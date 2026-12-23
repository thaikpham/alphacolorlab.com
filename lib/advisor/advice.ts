/** Dạng kết quả tư vấn, dùng chung server và trình duyệt. Thuần, client-safe. */
export const LEVELS = ["good", "better", "best"] as const;
export type Level = (typeof LEVELS)[number];

/** price: giá bán lẻ đề xuất (đồng), không có khi Sony Việt Nam không công bố; máy bán kèm ống thì là giá cả bộ. kit: ống đã tính trong giá bộ đó. */
export type AdviceItem = { slug: string; does: string; fits: string; price?: number; kit?: true };
export type Tier = {
  summary: string;
  /** Máy dùng ở mức này: máy mới trong items, hoặc máy đang có. */
  body: string;
  /** Món phải mua ở mức này (không gồm đồ đang có). */
  items: AdviceItem[];
  gain: string;
  stopIf: string;
  /** Tổng các món có giá (đồng), và phần hơn khoảng đầu tư đã chọn. lib/advisor/prices.ts ghi. */
  total?: number;
  over?: number;
};
export type Advice = {
  need: string;
  /** Có khi chưa cần mua: vấn đề nằm ở cài đặt hoặc cách chụp. */
  wait: string | null;
  tiers: Record<Level, Tier>;
  pick: Level;
  pickWhy: string;
  next: { slug: string; why: string; price?: number };
  /** Mã công thức Color Bank. */
  recipe: string | null;
  /** Đường dẫn bài học trong giáo trình Blog. */
  lessons: string[];
};

const text = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0;
const slug = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9-]{1,80}$/.test(x);
const money = (x: unknown) => x === undefined || (typeof x === "number" && Number.isFinite(x) && x >= 0);
const object = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

function isTier(x: unknown): x is Tier {
  return (
    object(x) && text(x.summary) && slug(x.body) && text(x.gain) && text(x.stopIf) && money(x.total) && money(x.over) &&
    Array.isArray(x.items) && x.items.every((i) => object(i) && slug(i.slug) && text(i.does) && text(i.fits) && money(i.price))
  );
}

/** Đúng dạng hay không (AI trả về, hoặc đọc lại từ localStorage). Món có thật hay không thì checkAdvice kiểm trên server. */
export function isAdvice(x: unknown): x is Advice {
  if (!object(x) || !object(x.tiers) || !object(x.next)) return false;
  const tiers = x.tiers;
  return (
    text(x.need) && (x.wait === null || text(x.wait)) && LEVELS.every((l) => isTier(tiers[l])) &&
    LEVELS.includes(x.pick as Level) && text(x.pickWhy) && slug(x.next.slug) && text(x.next.why) && money(x.next.price) &&
    (x.recipe === null || slug(x.recipe)) && Array.isArray(x.lessons) && x.lessons.every((l) => typeof l === "string" && /^\/blog\/[a-z0-9/-]+$/.test(l))
  );
}
