/** Chấm điểm mọi máy còn hợp (fit.ts) với mọi ống lắp được trong Product Wiki, rồi lấy bộ đáng nhất ở từng bậc. Chỉ server.
 * Điểm tính từ thông số trong data/products.json; trọng số của từng nhu cầu ở data/advisor-kits.json. Thêm máy hay ống vào Wiki thì tự được xét. */
import data from "../../data/advisor-kits.json" with { type: "json" };
import { products, productBySlug, type Product } from "../wiki.ts";
import { rangeOf, STRETCH } from "./budget.ts";
import { cameraFacts, cameras } from "./cameras.ts";
import { catalogItem, specsOf, takesLenses } from "./catalog.ts";
import { covers, grams, weightLimit } from "./check.ts";
import { outOf, type CameraFacts } from "./fit.ts";
import { isVideo, jobOf, painsOf, videoOnly, wantsLight, type KitJob, type Rung } from "./kits.ts";
import { priceOf, setPrice } from "./prices.ts";
import type { Answers } from "./questions.ts";

type Weights = Partial<Record<"sensor" | "af" | "stab" | "burst" | "video" | "mp" | "light" | "slots", number>>;
const BODY = data.body as Record<KitJob, Weights>;
/** cost: giá bán lẻ đề xuất của cả máy và ống, triệu đồng. fit: riêng điểm của ống, để mức trên không đổi sang ống kém hợp hơn. */
export type Kit = { body: string; lens?: string; cost: number; value: number; fit: number };

const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x));
/** Nội suy tuyến tính theo các mốc [x, y]. */
const curve = (x: number, ...pts: [number, number][]) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [[x0, y0], [x1, y1]] = [pts[i - 1], pts[i]];
    return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
  }
  return pts.at(-1)![1];
};
const log2 = Math.log2;

/** Ống nhìn từ một thân máy: tiêu cự quy đổi full-frame; khẩu ở đầu rộng, đầu dài và ở giữa; độ mở thật (mm) khi chụp chân dung và khi kéo hết cỡ; gam. */
type Optics = { min: number; max: number; f: number; far: number; mid: number; pupil: number; reach: number; g: number; macro: boolean; oss: boolean; pz: boolean; odd: boolean };
const CROP = [5.6, 2.7, 1.5, 1];

function opticsOf(l: Product, crop: number): Optics {
  const s = specsOf(l) as Record<string, number>;
  const stops = String(s.apertureMax).match(/[\d.]+/g)!.map(Number);
  const f = stops[0], long = l.slug.includes("stf") ? 5.6 : (stops[1] ?? f);
  return { min: s.focalMin * crop, max: s.focalMax * crop, f, far: long, mid: Math.sqrt(f * long), pupil: Math.min(s.focalMax, 135 / crop) / long, reach: s.focalMax / long, g: grams(l), macro: l.slug.includes("macro") && !l.slug.startsWith("fe-70-200"), oss: !!s.oss, pz: !!s.powerZoom, odd: /stf|fisheye/.test(l.slug) };
}
const builtIn = (c: CameraFacts): Optics => {
  const [min, max, f] = c.lens!;
  const far = max / min > 2 ? f * 1.6 : f, crop = CROP[c.sensor];
  return { min, max, f, far, mid: Math.sqrt(f * far), pupil: Math.min(max, 135) / crop / far, reach: max / crop / far, g: 0, macro: false, oss: c.stab === "optical", pz: true, odd: false };
};

/** Ống hợp với một nhu cầu tới đâu, khoảng 0 tới 10. */
function lensScore(o: Optics, job: KitJob, a: Answers): number {
  const pains = painsOf(a), zoom = o.max / o.min;
  const lit = (f: number) => curve(log2(f), [log2(1.4), 1], [1, 0.72], [1.5, 0.45], [2, 0.2], [2.7, 0]);
  // Ống zoom khẩu thay đổi thì tính khẩu ở giữa; chụp xa thì tính ở đầu dài
  const bright = lit(o.mid);
  const blur = clamp(o.pupil / 62);
  // Có tiêu cự nằm trong khoảng cần dùng; ống zoom chỉ cần chạm tới
  const near = (lo: number, hi: number) => (o.max < lo ? clamp(1 - log2(lo / o.max) * 1.6) : o.min > hi ? clamp(1 - log2(o.min / hi) * 1.6) : 1);
  const wide = curve(o.min, [15, 1], [20, 0.85], [24, 0.6], [28, 0.35], [36, 0]);
  let v = 0;
  switch (job) {
    case "portrait": v = near(70, 112) * (3 + 7 * blur) + (o.oss ? 1 : 0); break;
    case "moment": v = near(40, 62) * (3 + 5 * bright + 1.5 * clamp(o.pupil / 35) + (zoom > 1.8 && o.far < 3 ? 1 : 0)); break;
    case "fast": v = near(24, 52) * (2.5 + 7 * bright + (zoom > 1.8 && o.far < 3 ? 0.8 : 0)); break;
    case "allround": v = 5 * near(24, 28) * (o.min <= 29 ? 1 : 0.6) + 3 * curve(o.max, [35, 0], [70, 0.7], [105, 1]) + 3 * bright; break;
    case "daily": v = near(27, 55) * (3.5 + 3.5 * bright + (zoom > 1.8 ? 1.2 : 0)) - o.g / 350; break;
    case "zoom": v = 4 * clamp(1 - log2(Math.max(o.min, 28) / 28)) + 5.5 * curve(o.max, [70, 0], [200, 0.85], [360, 1]) + bright; break;
    case "wide": v = 7 * wide + (zoom > 1.3 ? 1.2 : 0) + 2 * bright; break;
    case "detail": v = o.macro ? 5 + 3.5 * curve(o.max, [45, 0], [90, 1]) + 1.5 * bright + (o.oss ? 0.5 : 0) : 0; break;
    case "reach": v = 8 * curve(o.max, [135, 0], [300, 0.5], [600, 0.95], [900, 1]) + 2 * clamp(o.reach / 110) + (zoom > 1.8 ? 0.8 : 0); break;
    case "stage": v = near(120, 220) * (2.5 + 4 * lit(o.far) + 2 * clamp(o.reach / 70) + (zoom > 2 ? 2 : 0)); break;
    case "event": v = near(28, 70) * (3 + 4.5 * bright + (zoom > 1.8 && o.far < 3 ? 1.8 + curve(o.max, [50, 0], [70, 1.5]) : 0)) * (o.min > 40 ? 0.75 : 1); break;
    case "vlog": v = 6.5 * curve(o.min, [15, 1], [20, 1], [24, 0.7], [27, 0.45], [35, 0]) + 1.5 * bright + (o.pz ? 1 : 0) + (zoom > 1.3 ? 0.7 : 0) - o.g / 400; break;
    case "talk": v = near(22, 50) * (3.5 + 5 * bright + (o.min <= 36 ? 1 : 0)) - o.g / 700; break;
    case "film": v = near(24, 52) * (3 + 5 * bright + (zoom > 1.8 && o.far < 3 ? 2 : 0)); break;
  }
  if (pains.includes("noise") || a.use?.[0] === "stage") v += 2.5 * bright;
  if (pains.includes("bokeh")) v += 2.5 * blur;
  if (pains.includes("wide") || a.look?.[0] === "scene") v += 3 * wide;
  if (pains.includes("reach") && job !== "reach") v += 3 * curve(o.max, [70, 0], [135, 0.5], [300, 1]);
  if (pains.includes("shake") && o.oss) v += 0.7;
  if (o.odd) v -= 3;
  // Ống macro lấy nét chậm và tối hơn ống cùng tầm: không làm ống chính khi khách không chụp cận
  if (o.macro && job !== "detail") v -= 1.5;
  return v;
}

/** Ống nặng thì bớt điểm, khách ngại cồng kềnh thì bớt nhiều hơn. */
const burden = (g: number, a: Answers) => g / (wantsLight(a) ? 350 : 1100);

function bodyScore(c: CameraFacts, mp: number | undefined, job: KitJob, a: Answers): number {
  const w = { ...BODY[job] };
  if (videoOnly(a)) w.video = (w.video ?? 0) + 2.5;
  else if (isVideo(a)) w.video = (w.video ?? 0) + 1.2;
  // Vừa chụp vừa quay thì kính ngắm vẫn đáng có
  const finder = isVideo(a) && !videoOnly(a) && c.evf ? 0.6 : 0;
  if (wantsLight(a)) w.light = (w.light ?? 0) + 3;
  if (painsOf(a).includes("shake")) w.stab = (w.stab ?? 0) + 2;
  if (painsOf(a).includes("blur")) w.af = (w.af ?? 0) + 1.5;
  if (a.pace?.[0] === "work") w.slots = (w.slots ?? 0) + 1.5;
  if (a.worry?.[0] === "old") w.af = (w.af ?? 0) + 1;
  const part = { sensor: c.sensor / 3, af: c.af / 3, stab: { ibis: 1, optical: 0.6, electronic: 0.3, none: 0 }[c.stab], burst: c.burst / 2, video: c.video / 3, mp: curve(mp ?? 12, [12, 0], [24, 0.55], [33, 0.75], [61, 1]), light: clamp(1 - c.grams / 1100), slots: c.slots - 1 };
  // Máy đã có đời sau kém đáng hơn, nhất là khi cửa hàng không còn bán; mẫu đang bán ở cửa hàng thì khách mới mua được và thử được
  return Object.entries(w).reduce((n, [k, x]) => n + x! * part[k as keyof typeof part], finder) - (c.newer ? (c.shop ? 1 : 2.5) : 0) + 0.7 * (c.shop ?? 0);
}

const OLDER = new Set<string>(data.olderLenses), SHOP = new Set<string>(data.shopLenses);
const LENSES = products().filter((p) => p.kind === "lens" && catalogItem(p.slug)).map((p) => ({ p, ff: p.group === "full-frame" }));
const scoreOf = (p: Product, crop: number, job: KitJob, a: Answers) => lensScore(opticsOf(p, crop), job, a) - (OLDER.has(p.slug) ? 1.2 : 0) + (SHOP.has(p.slug) ? 0.8 : 0);
const BODIES = cameras().map((c) => ({ c, p: productBySlug(c.slug)! }));

/** cost: triệu đồng; Infinity là ống Sony Việt Nam không bán rời. */
export type LensPick = { slug: string; cost: number; fit: number; value: number };
/** Mọi ống lắp được trên một máy, chấm cho một nhu cầu, hợp nhất đứng trước. */
export function lensesFor(body: Product, job: KitJob, a: Answers): LensPick[] {
  const key = body.slug + keyOf(job, a);
  let hit = picks.get(key);
  if (!hit) {
    if (picks.size > 4000) picks.clear();
    picks.set(key, (hit = rankLenses(body, job, a)));
  }
  return hit;
}
const picks = new Map<string, LensPick[]>();
function rankLenses(body: Product, job: KitJob, a: Answers): LensPick[] {
  const crop = CROP[cameraFacts(body.slug).sensor];
  return LENSES.filter(({ p }) => covers(p, body))
    .map(({ p }) => { const fit = scoreOf(p, crop, job, a); return { slug: p.slug, cost: (priceOf(p.slug) ?? Infinity) / 1e6, fit, value: fit - burden(grams(p), a) }; })
    .sort((x, y) => y.value - x.value);
}
const LENS_STEPS = [9, 16, 30, 50, 100, Infinity];
/** Thang ống cho máy đang có: ở mỗi bậc giá là ống hợp nhất, bậc sau phải hơn bậc trước. from: bỏ các bậc dưới chừng này triệu. */
export function lensLadder(picks: LensPick[], from = 0): string[] {
  const top = Math.max(...picks.map((x) => x.fit)), out: LensPick[] = [];
  for (const cap of LENS_STEPS) {
    if (cap < from) continue;
    const x = picks.find((l) => l.cost <= cap && l.fit >= top * 0.4);
    if (x && (!out.length || x.value > out.at(-1)!.value)) out.push(x);
  }
  return out.map((x) => x.slug);
}

// Màu và dự định sau này không đổi bộ máy
const keyOf = (job: KitJob, a: Answers) => JSON.stringify([job, a.start?.[0] === "phone", a.use, a.scene, a.medium, a.look, painsOf(a), a.worry, a.spend, a.add, a.pace]);
const cache = new Map<string, Kit[]>();

/** Mọi bộ dùng được cho nhu cầu này, đáng nhất đứng trước. */
export function kitsOf(job: KitJob, a: Answers): Kit[] {
  const key = keyOf(job, a), hit = cache.get(key);
  if (hit) return hit;
  const limit = weightLimit(a), out: Kit[] = [];
  const lens = new Map<number, { p: Product; fit: number; ff: boolean }[]>();
  for (const { c, p } of BODIES) {
    if (outOf(c, a)) continue;
    const value = bodyScore(c, specsOf(p).megapixels as number | undefined, job, a);
    if (!takesLenses(p)) {
      const fit = lensScore(builtIn(c), job, a), vnd = setPrice(c.slug);
      if (vnd) out.push({ body: c.slug, cost: vnd / 1e6, value: value + fit, fit });
      continue;
    }
    if (!lens.has(c.sensor)) lens.set(c.sensor, LENSES.map((l) => ({ ...l, fit: scoreOf(l.p, CROP[c.sensor], job, a) })));
    for (const l of lens.get(c.sensor)!) {
      const vnd = (l.ff || c.sensor < 3) && grams(p) + grams(l.p) <= limit ? setPrice(c.slug, l.p.slug) : undefined;
      if (vnd) out.push({ body: c.slug, lens: l.p.slug, cost: vnd / 1e6, value: value + l.fit - burden(grams(l.p), a), fit: l.fit });
    }
  }
  // Bỏ các bộ có ống không làm được việc chính; mức cân nặng làm còn quá ít bộ thì nới ra
  const top = Math.max(...out.map((k) => k.fit)), apt = (share: number) => out.filter((k) => k.fit >= top * share);
  const main = apt(0.4), good = (main.length >= 6 ? main : apt(0.1)).sort((x, y) => y.value - x.value || x.cost - y.cost);
  if (cache.size > 4000) cache.clear();
  cache.set(key, good);
  return good;
}

const BUDGETS = data.budgets as Record<"first" | "again", Record<string, number[]>>;
/** Lên mức thì ống không được kém hợp đi quá chừng này điểm; không còn bộ nào thì mới nới. */
const SLACK = [1, 2, 4];

type Better = (from: Rung, to: Rung) => boolean;
const rung = (k: Kit): Rung => (k.lens ? [k.body, k.lens] : [k.body]);
const chosen = new Map<string, Rung[]>();

/** Triệu đồng tối đa của ba bậc. Đã chọn khoảng đầu tư: bậc đầu trong khoảng, bậc giữa chạm mức cao nhất, bậc cuối được hơn một chút. Chưa chắc: theo câu pace. */
function capsOf(a: Answers): number[] {
  const range = rangeOf(a), pace = a.pace?.[0] ?? "try";
  if (!range) return BUDGETS[a.start?.[0] === "phone" ? "first" : "again"][pace === "work" && a.use?.[0] === "wild" ? "wildWork" : pace];
  const [from, to] = range;
  if (to === Infinity) return OPEN;
  const low = from || to * 0.7;
  return [low + (to - low) * 0.45, to, to * STRETCH];
}
/** Khoảng trên 120 triệu không có mức cao nhất. */
const OPEN = [170, 240, 340];

/** Ba bộ phải mua, mỗi bậc là bộ nhiều điểm nhất trong bậc đó. better(dưới, trên): mức trên phải có điều hơn thật so với mức dưới. skip: máy khách đang có. reserve: triệu đồng để dành cho phụ kiện ở từng mức. */
export function threeKits(job: KitJob, a: Answers, better: Better, skip: readonly string[] = [], reserve: readonly number[] = [0, 0, 0]): Rung[] {
  const key = `${keyOf(job, a)}${skip.join()}${reserve.join()}`, hit = chosen.get(key);
  if (hit) return hit;
  const all = kitsOf(job, a).filter((k) => !skip.includes(k.body)), range = rangeOf(a);
  const caps = capsOf(a).map((c, i) => c - reserve[i]);
  const climbUp = (grow: number): Kit[] => {
    const out: Kit[] = [];
    for (const budget of caps) {
      const last = out.at(-1);
      // Bậc đầu không thấp hơn hẳn khoảng khách đã chọn, trừ khi không có bộ nào như vậy
      let k = last ? undefined : (all.find((x) => x.cost <= budget && x.cost >= (range?.[0] ?? 0) * 0.8) ?? all.find((x) => x.cost <= budget));
      if (!last) for (let cap = budget; !k && cap < budget * grow; cap *= 1.1) k = all.find((x) => x.cost <= cap);
      else for (const slack of SLACK) {
        // Bậc này không có bộ nào hơn thật thì nới dần lên bậc trên
        for (let cap = budget; !k && cap <= budget * grow; cap *= 1.2) k = all.find((x) => x.cost <= cap && x.cost > last.cost && x.fit >= last.fit - slack && x.value > last.value - slack + SLACK[0] && better(rung(last), rung(x)));
      }
      if (!k) break;
      out.push(k);
    }
    return out;
  };
  let out = climbUp(range ? 1 : 2);
  // Trong khoảng đã chọn không đủ ba bậc: xếp lại trong khoảng, rồi mới vượt khoảng
  if (out.length < 3 && range) out = chain(all.filter((k) => k.cost <= caps[2]), better);
  if (out.length < 3 && range) out = climbUp(3);
  const three = (out.length === 3 ? out : chain(all, better)).map(rung);
  if (chosen.size > 4000) chosen.clear();
  chosen.set(key, three);
  return three;
}

/** Ít máy còn hợp nên bậc đầu đã là bộ tốt nhất: xếp lại từ bộ tốt nhất đi xuống, lấy ba bộ mà bộ sau hơn bộ trước. */
function chain(all: Kit[], better: Better): Kit[] {
  const seen = new Set<string>(), firsts: Kit[] = [];
  for (const k of all) for (const id of [k.body, k.lens ?? ""]) if (id && !seen.has(id)) { seen.add(id); if (!firsts.includes(k)) firsts.push(k); }
  // Bộ đầu tiên của từng máy, từng ống thường đủ; không xếp được ba bộ thì xét rộng hơn
  const found = climb(firsts, better);
  return found.length ? found : climb(all.slice(0, 120), better);
}

function climb(tops: Kit[], better: Better): Kit[] {
  let best: Kit[] = [], sum = -Infinity;
  for (const z of tops) for (const y of tops) {
    if (y.cost >= z.cost || z.value + y.value * 2 <= sum || !better(rung(y), rung(z))) continue;
    for (const x of tops) if (x.cost < y.cost && x.value + y.value + z.value > sum && better(rung(x), rung(y))) { sum = x.value + y.value + z.value; best = [x, y, z]; }
  }
  return best;
}
