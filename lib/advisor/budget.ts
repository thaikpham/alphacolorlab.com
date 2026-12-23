/** Khoảng đầu tư khách chọn (câu spend của người mua bộ mới, câu add của người đã có máy). Triệu đồng. Thuần, client-safe. */
import type { Answers } from "./questions.ts";

/** Mã đáp án là số triệu cao nhất của khoảng. "unsure" không có ở đây: khi đó chọn theo câu pace. */
const RANGES: Record<string, Record<string, readonly [from: number, to: number]>> = {
  spend: { "25": [0, 25], "40": [25, 40], "70": [40, 70], "120": [70, 120], max: [120, Infinity] },
  add: { "10": [0, 10], "25": [10, 25], "50": [25, 50], "100": [50, 100], max: [100, Infinity] },
};
/** Mức cao nhất được hơn khoảng đã chọn tới chừng này. */
export const STRETCH = 1.3;

/** undefined: chưa hỏi tới, hoặc khách chưa chắc. */
export const rangeOf = (a: Answers): readonly [from: number, to: number] | undefined => RANGES.spend[a.spend?.[0]] ?? RANGES.add[a.add?.[0]];
/** 16681091 thành "16,7": số triệu, làm tròn một chữ số. */
export const millions = (vnd: number) => (Math.round(vnd / 1e5) / 10).toLocaleString("vi-VN");
