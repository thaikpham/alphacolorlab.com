/** Câu trả lời của phần Tư vấn combo: nhánh câu hỏi và kiểm dữ liệu gửi lên. Thuần, client-safe. Chữ và mã đáp án ở wiki.advisor.questions (app/content.ts). */
import { wiki } from "../../app/content.ts";

export type Question = (typeof wiki.advisor.questions)[number];
export type Answers = Record<string, string[]>;
/** Đồ đang có: slug trong Product Wiki. */
export type Owned = { body: string[]; lens: string[]; acc: string[] };
export type AdvisorRequest = { answers: Answers; owned: Owned };

const MAX_OWNED = 40;
const SLUG = /^[a-z0-9-]{1,80}$/;

/** Các câu phải hỏi theo câu đầu tiên. Chưa trả lời câu đầu thì tính như người chưa có máy. */
export function questionsFor(answers: Answers): Question[] {
  const branch = answers.start?.[0] === "own" ? "own" : "new";
  return wiki.advisor.questions.filter((q) => !q.only || q.only === branch);
}

/** Bấm một đáp án: câu một đáp án thì thay, câu nhiều đáp án thì bật tắt, đủ số thì bỏ đáp án cũ nhất. */
export function pickOption(q: Question, picked: readonly string[], option: string): string[] {
  const max = q.max ?? 1;
  if (max === 1) return [option];
  if (picked.includes(option)) return picked.filter((x) => x !== option);
  return [...picked, option].slice(-max);
}

const slugs = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === "string" && SLUG.test(s)))].slice(0, MAX_OWNED) : []);

/** Dữ liệu từ trình duyệt là dữ liệu lạ: chỉ nhận mã đáp án có thật, đủ mọi câu của nhánh. Sai thì null. */
export function parseRequest(raw: unknown): AdvisorRequest | null {
  const r = raw as { answers?: Record<string, unknown>; owned?: Record<string, unknown> } | null;
  if (!r || typeof r !== "object" || !r.answers || typeof r.answers !== "object") return null;
  const start = r.answers.start;
  const answers: Answers = {};
  for (const q of questionsFor({ start: Array.isArray(start) ? start : [] })) {
    const picked = r.answers[q.id];
    if (!Array.isArray(picked) || !picked.length || picked.length > (q.max ?? 1) || new Set(picked).size !== picked.length) return null;
    if (!picked.every((p) => q.options.some(([id]) => id === p))) return null;
    answers[q.id] = picked;
  }
  const own = answers.start[0] === "own";
  const owned = own ? { body: slugs(r.owned?.body), lens: slugs(r.owned?.lens), acc: slugs(r.owned?.acc) } : { body: [], lens: [], acc: [] };
  if (own && !owned.body.length) return null;
  return { answers, owned };
}
