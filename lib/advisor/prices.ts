/** Giá bán lẻ đề xuất của Sony Việt Nam (data/prices.json), đã gồm VAT. Chỉ server. Món không có trong file là Sony Việt Nam không công bố giá: không đoán. */
import data from "../../data/prices.json" with { type: "json" };
import { productBySlug } from "../wiki.ts";
import { LEVELS, type Advice, type Tier } from "./advice.ts";
import { rangeOf } from "./budget.ts";
import type { AdvisorRequest } from "./questions.ts";

const ITEMS = data.items as Record<string, number>;
const KITS = new Map((data.kits as [string, string, number][]).map(([body, lens, vnd]) => [`${body}+${lens}`, vnd]));
/** Ngày xem giá, dạng 23/12/2026. */
export const PRICE_DATE = data.checked.split("-").reverse().join("/");

export const priceOf = (slug: string): number | undefined => ITEMS[slug];
const kitOf = (body: string, lens: string) => {
  const vnd = KITS.get(`${body}+${lens}`);
  return vnd !== undefined && vnd <= (ITEMS[body] ?? Infinity) + (ITEMS[lens] ?? Infinity) ? vnd : undefined;
};
/** Giá một máy, hoặc máy kèm ống; ống kit chỉ có giá khi mua cùng máy. undefined: không đủ giá. */
export function setPrice(body: string, lens?: string): number | undefined {
  if (!lens) return ITEMS[body];
  return kitOf(body, lens) ?? (ITEMS[body] && ITEMS[lens] ? ITEMS[body] + ITEMS[lens] : undefined);
}
/** Tổng các món mua cùng nhau, tính giá bộ kit nếu có. Món chưa có giá thì không cộng. */
export function totalOf(slugs: readonly string[]): number {
  const kit = kitIn(slugs);
  return slugs.reduce((n, s) => n + (kit && (s === kit.body || s === kit.lens) ? 0 : (ITEMS[s] ?? 0)), kit?.vnd ?? 0);
}
function kitIn(slugs: readonly string[]) {
  const body = slugs.find((s) => productBySlug(s)?.kind === "camera");
  for (const lens of body ? slugs : []) {
    const vnd = kitOf(body!, lens);
    if (vnd !== undefined) return { body: body!, lens, vnd };
  }
}

/** Ghi giá từng món, tổng và phần hơn khoảng đã chọn vào kết quả. Dùng chung cho quy tắc và AI: giá luôn lấy từ data/prices.json, không lấy từ chữ. */
export function withPrices(advice: Advice, req: AdvisorRequest): Advice {
  const top = (rangeOf(req.answers)?.[1] ?? Infinity) * 1e6;
  const price = (t: Tier): Tier => {
    const slugs = t.items.map((i) => i.slug), kit = kitIn(slugs), total = totalOf(slugs);
    const items = t.items.map((i) => (i.slug === kit?.lens ? { ...i, kit: true as const } : { ...i, price: i.slug === kit?.body ? kit.vnd : priceOf(i.slug) }));
    return { ...t, items, total, ...(total > top ? { over: total - top } : {}) };
  };
  return { ...advice, tiers: Object.fromEntries(LEVELS.map((l) => [l, price(advice.tiers[l])])) as Advice["tiers"], next: { ...advice.next, price: priceOf(advice.next.slug) } };
}
