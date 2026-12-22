/** Kiểm combo AI chọn: món có thật, ống hợp máy, pin đúng loại, không trùng đồ đang có, vừa cân nặng, không ghi giá. Chỉ server.
 * Trả danh sách lỗi bằng chữ để gửi lại cho AI sửa. Rỗng là dùng được. */
import { productBySlug, type Product } from "../wiki.ts";
import { LEVELS, type Advice, type Level, type Tier } from "./advice.ts";
import { batteryOf, catalogItem, lessonTitle, NO_PICTURE_PROFILE, recipeName, specsOf, takesLenses } from "./catalog.ts";
import type { AdvisorRequest } from "./questions.ts";

const MAX_ITEMS = 6;
const MAX_LESSONS = 3;
const MAX_CHARS = 420;
/** Câu "Máy nặng tới đâu thì bạn sẽ để ở nhà?": tổng gam của máy và ống nhẹ nhất dùng được. */
export const CARRY_LIMIT: Record<string, number> = { pocket: 500, day: 800, bag: 1500, any: Infinity };
// (?!\p{L}) thay cho \b: \b của JS không hiểu chữ có dấu, "10 trên" sẽ bị tính là "10 tr"
export const MONEY = /\d[\d.,]*\s*(?:(?:triệu|tr|nghìn|ngàn|đồng|đ|vnđ|vnd|usd|đô)(?!\p{L})|[₫$])|[$₫]\s*\d/iu;

export const grams = (p: Product) => (specsOf(p).weightG as number | undefined) ?? 0;
const fullFrame = (p: Product) => (p.kind === "camera" ? specsOf(p).sensorFormat === "full-frame" : p.group === "full-frame");
// Ống APS-C gắn máy full-frame thì máy cắt khung: không bán kèm, và không tính là ống dùng được
export const covers = (lens: Product, body: Product) => takesLenses(body) && (fullFrame(lens) || !fullFrame(body));

/** Một món mua thêm có dùng được với máy này không. Trả lý do khi không. */
export function mismatch(p: Product, body: Product): string | null {
  if (p.kind === "lens" && !takesLenses(body)) return `${p.slug} là ống rời, ${body.slug} có ống liền thân`;
  if (p.kind === "lens" && !covers(p, body)) return `${p.slug} là ống APS-C, ${body.slug} là máy full-frame`;
  if (p.group === "battery" && batteryOf(body) !== p.code) return `pin ${p.slug} không dùng cho ${body.slug} (máy dùng ${batteryOf(body) ?? "pin chưa rõ, bỏ món pin"})`;
  return null;
}

function checkTier(level: Level, t: Tier, req: AdvisorRequest): string[] {
  const { owned } = req;
  const at = `tiers.${level}`;
  const out: string[] = [];
  const mine = owned.body.includes(t.body);
  const body = mine ? productBySlug(t.body) : catalogItem(t.body);
  if (!body || body.kind !== "camera") return [`${at}.body: "${t.body}" không phải máy ảnh trong danh mục`];

  const slugs = t.items.map((i) => i.slug);
  if (!slugs.length || slugs.length > MAX_ITEMS) out.push(`${at}.items: cần 1 đến ${MAX_ITEMS} món`);
  if (new Set(slugs).size !== slugs.length) out.push(`${at}.items: có món trùng nhau`);
  if (!mine && !slugs.includes(t.body)) out.push(`${at}: khách chưa có ${t.body} nên máy này phải nằm trong items`);

  const lenses: Product[] = [];
  for (const slug of slugs) {
    const p = catalogItem(slug);
    if (!p) { out.push(`${at}.items: "${slug}" không có trong danh mục`); continue; }
    // Pin và thẻ mua thêm viên thứ hai là bình thường
    const spare = p.group === "battery" || p.group === "memory-card";
    if (!spare && [...owned.body, ...owned.lens, ...owned.acc].includes(slug)) out.push(`${at}.items: khách đã có ${slug}`);
    if (p.kind === "camera" && slug !== t.body) out.push(`${at}.items: chỉ mua một máy, ${slug} khác body ${t.body}`);
    const why = mismatch(p, body);
    if (why) out.push(`${at}.items: ${why}`);
    if (p.kind === "lens") lenses.push(p);
  }

  const usable = [...lenses, ...owned.lens.map(productBySlug)].filter((l): l is Product => !!l && l.kind === "lens" && covers(l, body));
  if (takesLenses(body) && !usable.length) out.push(`${at}: ${body.slug} chưa có ống kính nào dùng được`);
  const weight = grams(body) + (usable.length ? Math.min(...usable.map(grams)) : 0);
  const limit = CARRY_LIMIT[req.answers.carry[0]];
  // Máy khách đang dùng thì không tính: họ đã mang nó rồi, nhưng máy mới phải vừa
  if (!mine && weight > limit) out.push(`${at}: máy và ống nhẹ nhất nặng ${weight} g, khách chỉ chịu mang ${limit} g`);
  return out;
}

export function checkAdvice(a: Advice, req: AdvisorRequest): string[] {
  const out = LEVELS.flatMap((l) => checkTier(l, a.tiers[l], req));
  const key = (l: Level) => a.tiers[l].items.map((i) => i.slug).sort().join();
  if (new Set(LEVELS.map(key)).size < LEVELS.length) out.push("tiers: ba mức phải khác nhau");

  const picked = a.tiers[a.pick];
  const next = catalogItem(a.next.slug);
  const body = productBySlug(picked.body);
  if (!next) out.push(`next.slug: "${a.next.slug}" không có trong danh mục`);
  else if ([...picked.items.map((i) => i.slug), ...req.owned.body, ...req.owned.lens, ...req.owned.acc].includes(next.slug)) out.push(`next.slug: ${next.slug} đã có ở mức ${a.pick} hoặc khách đã có`);
  else if (body && next.kind !== "camera") {
    const why = mismatch(next, body);
    if (why) out.push(`next.slug: ${why}`);
  }

  if (a.recipe !== null) {
    if (!recipeName(a.recipe)) out.push(`recipe: không có công thức "${a.recipe}"`);
    else if (NO_PICTURE_PROFILE.has(picked.body)) out.push(`recipe: ${picked.body} không có Picture Profile, để null`);
  }
  if (a.lessons.length > MAX_LESSONS) out.push(`lessons: tối đa ${MAX_LESSONS} bài`);
  for (const l of a.lessons) if (!lessonTitle(l)) out.push(`lessons: không có bài "${l}"`);
  if (a.wait !== null && !a.lessons.length) out.push("wait: khuyên chưa mua thì phải kèm ít nhất một bài học");

  const texts: [string, string | null][] = [
    ["need", a.need], ["wait", a.wait], ["pickWhy", a.pickWhy], ["next.why", a.next.why],
    ...LEVELS.flatMap((l) => {
      const t = a.tiers[l];
      return [[`tiers.${l}.summary`, t.summary], [`tiers.${l}.gain`, t.gain], [`tiers.${l}.stopIf`, t.stopIf], ...t.items.flatMap((i) => [[`${l}/${i.slug}.does`, i.does], [`${l}/${i.slug}.fits`, i.fits]])] as [string, string][];
    }),
  ];
  for (const [at, s] of texts) {
    if (!s) continue;
    if (MONEY.test(s)) out.push(`${at}: không ghi số tiền`);
    if (s.length > MAX_CHARS) out.push(`${at}: dài quá ${MAX_CHARS} ký tự`);
  }
  return out;
}
