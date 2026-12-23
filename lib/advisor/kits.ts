/** Từ câu trả lời ra nhu cầu chính. Thuần, client-safe.
 * Mỗi đáp án bỏ phiếu cho vài nhu cầu (data/advisor-kits.json), nhu cầu nhiều phiếu nhất thắng. Máy nào bị loại: fit.ts. Chọn máy và ống: score.ts. */
import data from "../../data/advisor-kits.json" with { type: "json" };
import type { Answers } from "./questions.ts";

export type KitJob = keyof typeof data.body;
/** [máy, ống]; máy ống liền thì không có ống. */
export type Rung = readonly [body: string, lens?: string];

const VOTES = data.votes as Record<string, Record<string, Partial<Record<KitJob, number>>>>;

/** Khó chịu của người đã có máy, tấm hình bị hụt của người mới: cùng bộ mã. */
export const painsOf = (a: Answers): string[] => a.pain ?? a.miss ?? a.vmiss ?? [];
export const isVideo = (a: Answers) => a.use?.[0] === "content" || (!!a.medium && a.medium[0] !== "photo");
export const videoOnly = (a: Answers) => a.use?.[0] === "content" || a.medium?.[0] === "video";
export const wantsLight = (a: Answers) => a.worry?.[0] === "bulky";

export function jobOf(a: Answers): KitJob {
  const sum = new Map<KitJob, number>();
  const add = (q: string, ids: string[] = []) => {
    for (const id of ids) for (const [job, n] of Object.entries(VOTES[q][id] ?? {})) sum.set(job as KitJob, (sum.get(job as KitJob) ?? 0) + n);
  };
  for (const q of ["use", "scene", "medium", "look"]) add(q, a[q]);
  add("pain", painsOf(a));
  // Bằng phiếu thì nhu cầu được nêu trước thắng
  let best: KitJob = "allround", top = 0;
  for (const [job, n] of sum) if (n > top) [best, top] = [job, n];
  return best;
}
