/** Câu trả lời của phần Tư vấn combo: nhánh câu hỏi, kiểm dữ liệu gửi lên, link kết quả. Thuần, client-safe. Chữ và mã đáp án ở wiki.advisor.questions (app/content.ts). */
import { wiki } from "../../app/content.ts";

export type Question = (typeof wiki.advisor.questions)[number];
export type Answers = Record<string, string[]>;
/** Đồ đang có: slug trong Product Wiki. */
export type Owned = { body: string[]; lens: string[]; acc: string[] };
export type AdvisorRequest = { answers: Answers; owned: Owned };

const MAX_OWNED = 40;
const SLUG = /^[a-z0-9-]{1,80}$/;
const KINDS = ["body", "lens", "acc"] as const;

/** Các câu phải hỏi theo những câu đã trả lời. Chưa trả lời câu đầu thì tính như người chưa có máy. */
export function questionsFor(answers: Answers): Question[] {
  const hit = ([id, options]: [string, string[]]) => !!answers[id]?.some((x) => options.includes(x));
  return wiki.advisor.questions.filter((q) => Object.entries(q.if ?? {}).every(hit) && !Object.entries(q.unless ?? {}).some(hit));
}

/** Bấm một đáp án: câu một đáp án thì thay, câu nhiều đáp án thì bật tắt, đủ số thì bỏ đáp án cũ nhất. */
export function pickOption(q: Question, picked: readonly string[], option: string): string[] {
  const max = q.max ?? 1;
  if (max === 1) return [option];
  if (picked.includes(option)) return picked.filter((x) => x !== option);
  return [...picked, option].slice(-max);
}

/** Bỏ câu trả lời của nhánh không còn hỏi (khách quay lại đổi câu trước). */
export const relevant = (answers: Answers): Answers => Object.fromEntries(questionsFor(answers).filter((q) => answers[q.id]?.length).map((q) => [q.id, answers[q.id]]));

/** Ảnh của một đáp án trong public/advisor/. */
export const photoOf = (q: Question, option: string) => `/advisor/${q.options.find(([id]) => id === option)?.[2] ?? `${q.id}-${option}`}.webp`;

const slugs = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((s): s is string => typeof s === "string" && SLUG.test(s)))].slice(0, MAX_OWNED) : []);

/** Dữ liệu từ trình duyệt là dữ liệu lạ: chỉ nhận mã đáp án có thật, đủ mọi câu của nhánh. Sai thì null. */
export function parseRequest(raw: unknown): AdvisorRequest | null {
  const r = raw as { answers?: Record<string, unknown>; owned?: Record<string, unknown> } | null;
  if (!r || typeof r !== "object" || !r.answers || typeof r.answers !== "object") return null;
  const answers: Answers = {};
  // Câu sau có hỏi hay không tùy câu trước, nên tính lại danh sách sau mỗi câu
  for (let q; (q = questionsFor(answers).find((x) => !answers[x.id])); ) {
    const picked = r.answers[q.id], { options, max = 1 } = q;
    if (!Array.isArray(picked) || !picked.length || picked.length > max || new Set(picked).size !== picked.length) return null;
    if (!picked.every((p) => options.some(([id]) => id === p))) return null;
    answers[q.id] = picked;
  }
  const own = answers.start[0] === "own";
  const owned = own ? { body: slugs(r.owned?.body), lens: slugs(r.owned?.lens), acc: slugs(r.owned?.acc) } : { body: [], lens: [], acc: [] };
  if (own && !owned.body.length) return null;
  return { answers, owned };
}

/** Phần đang hỏi dở, đọc lại từ sessionStorage: giữ các câu còn đúng dạng, bỏ phần hỏng. */
export function parseDraft(raw: unknown): { answers: Answers; gear: Owned | null } | null {
  const r = raw as { answers?: Record<string, unknown>; gear?: Record<string, unknown> | null } | null;
  if (!r || typeof r !== "object" || !r.answers || typeof r.answers !== "object") return null;
  const kept: Answers = {};
  for (const { id, options, max = 1 } of wiki.advisor.questions) {
    const picked = r.answers[id];
    if (Array.isArray(picked) && picked.length && picked.length <= max && picked.every((p) => options.some(([o]) => o === p))) kept[id] = [...new Set(picked)];
  }
  const answers = relevant(kept);
  return answers.start ? { answers, gear: r.gear ? { body: slugs(r.gear.body), lens: slugs(r.gear.lens), acc: slugs(r.gear.acc) } : null } : null;
}

/** Link kết quả: câu trả lời nằm sau dấu #, không gửi lên máy chủ khi mở trang. Cùng câu trả lời thì người nhận thấy cùng combo. */
export function toHash({ answers, owned }: AdvisorRequest): string {
  const parts = [...Object.entries(answers), ...KINDS.map((k) => [`co-${k}`, owned[k]] as const)].filter(([, v]) => v.length);
  return `#${parts.map(([k, v]) => `${k}=${v.join(",")}`).join("&")}`;
}
export function fromHash(hash: string): AdvisorRequest | null {
  const got = Object.fromEntries([...new URLSearchParams(hash.replace(/^#/, ""))].map(([k, v]) => [k, v.split(",")]));
  return parseRequest({ answers: got, owned: Object.fromEntries(KINDS.map((k) => [k, got[`co-${k}`]])) });
}
