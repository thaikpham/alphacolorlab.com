import { parseChecks } from "./checks.ts";
import { parseLearned } from "./learned.ts";
import { parseQuiz, type QuizState } from "./quiz.ts";

/** Mang tiến độ giáo trình sang máy khác bằng một link: dữ liệu nén nằm sau dấu # nên không gửi lên máy chủ. Máy nhận gộp vào, không ghi đè. */
export type Progress = { learned: string[]; quiz: QuizState; checks: string[] };

const KEYS = { learned: "learned", quiz: "quiz", checks: "article-checks" } as const;
/** Link người lạ gửi: dài hơn mức này thì không mở, để file nén nhỏ không bung thành dữ liệu khổng lồ. */
const MAX_CODE = 30_000;
const MAX_JSON = 200_000;

async function pipe(bytes: Uint8Array<ArrayBuffer>, through: CompressionStream | DecompressionStream, max = Infinity): Promise<Uint8Array> {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new Error("Dữ liệu quá lớn");
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export async function encodeProgress(p: Progress): Promise<string> {
  const json = JSON.stringify({ l: p.learned, p: p.quiz.passed, r: p.quiz.review, c: p.checks });
  const bytes = await pipe(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Mọi trường được kiểm lại như dữ liệu người lạ gửi. Hỏng hoặc rỗng thì null. */
export async function decodeProgress(code: string): Promise<Progress | null> {
  if (!code || code.length > MAX_CODE) return null;
  try {
    const bytes = Uint8Array.from(atob(code.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    const v = JSON.parse(new TextDecoder().decode(await pipe(bytes, new DecompressionStream("deflate-raw"), MAX_JSON))) as Record<string, unknown> | null;
    const p: Progress = {
      learned: parseLearned(JSON.stringify(v?.l ?? null)),
      quiz: parseQuiz(JSON.stringify({ passed: v?.p, review: v?.r })),
      checks: parseChecks(JSON.stringify(v?.c ?? null)),
    };
    return isEmpty(p) ? null : p;
  } catch {
    return null;
  }
}

export const isEmpty = (p: Progress) => !p.learned.length && !p.quiz.passed.length && !p.checks.length && !Object.keys(p.quiz.review).length;

/** Gộp hai máy: bài đã học và dấu tick lấy cả hai; câu ôn có ở cả hai thì theo lịch tới sớm hơn. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const review = { ...a.quiz.review };
  for (const [id, r] of Object.entries(b.quiz.review)) if (!review[id] || r.due < review[id].due) review[id] = r;
  return {
    learned: parseLearned(JSON.stringify([...a.learned, ...b.learned])),
    quiz: parseQuiz(JSON.stringify({ passed: [...a.quiz.passed, ...b.quiz.passed], review })),
    checks: parseChecks(JSON.stringify([...a.checks, ...b.checks])),
  };
}

export const readProgress = (): Progress => ({
  learned: parseLearned(localStorage.getItem(KEYS.learned)),
  quiz: parseQuiz(localStorage.getItem(KEYS.quiz)),
  checks: parseChecks(localStorage.getItem(KEYS.checks)),
});

/** Gộp tiến độ nhận được vào máy này, đọc lại bộ nhớ ngay lúc ghi. */
export function addProgress(p: Progress) {
  const m = mergeProgress(readProgress(), p);
  for (const k of ["learned", "quiz", "checks"] as const) {
    localStorage.setItem(KEYS[k], JSON.stringify(m[k]));
    window.dispatchEvent(new Event(KEYS[k]));
  }
}
