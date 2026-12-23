/** Danh mục gửi cho AI: máy, ống kính và phụ kiện còn nên mua, công thức màu, bài học. Chỉ server (đọc cả danh mục và bài giới thiệu). */
import prices from "../../data/prices.json" with { type: "json" };
import { products, type Product } from "../wiki.ts";
import { productIntro } from "../productIntros.ts";
import { course } from "../blog.ts";
import { recipeScenes } from "../recipeScenes.ts";
import presets from "../zve10/presets.ts";

// Máy quá chuyên nghiệp, khách tầm này tự biết mình cần gì nên không tư vấn (chủ dự án quyết 2026-12-23). Trần tư vấn: A7R VI, FX5, A1 II, A9 III
const PRO_CINEMA = new Set(["fr7", "fx6", "venice-2"]);
// Phụ kiện hợp để tư vấn. Tay cầm pin VG-* chỉ vừa một số thân máy mà danh mục chưa ghi máy nào, nên không gợi ý.
const ACCESSORY_GROUPS = new Set(["mic", "grip", "memory-card", "battery", "flash", "tripod", "xlr"]);
// Micro cho phòng thu, máy tính hoặc cần bộ chuyển riêng, phụ kiện rời của đèn, thẻ cho máy không có trong danh mục tư vấn
const SKIP = new Set(["c-100", "c-80", "ecm-100n", "ecm-100u", "ecm-pcv80u", "ecm-tl3", "fa-eba1", "fa-rg1", "fa-wrc1m", "fa-wrr1", "vmc-mm1", "ceb-g", "np-fm500h"]);
// Trang thông số của Sony ghi pin này; data/products.json chưa có dòng pin cho Cinema Line
const CINEMA_BATTERY: Record<string, string> = { fx3: "NP-FZ100", fx30: "NP-FZ100" };

type Specs = Record<string, unknown>;
export const specsOf = (p: Product) => p.specs as Specs;
export const batteryOf = (p: Product) => (specsOf(p).battery as string | undefined) ?? CINEMA_BATTERY[p.slug] ?? null;
/** Máy ngàm E thay ống được. Máy compact có ống liền thân. */
export const takesLenses = (p: Product) => p.kind === "camera" && p.group !== "compact";

const discontinued = (slug: string) => {
  const i = productIntro(slug);
  // GP-VPT2BT chỉ ngừng bản màu đen
  return !!i && slug !== "gp-vpt2bt" && [i.segment, i.audience, i.best, ...i.points].some((t) => /ngừng (sản xuất|bán)/.test(t));
};

function buyable(p: Product): boolean {
  if (SKIP.has(p.slug) || PRO_CINEMA.has(p.slug) || discontinued(p.slug)) return false;
  return p.kind !== "accessory" || (ACCESSORY_GROUPS.has(p.group) && !p.slug.startsWith("vg-"));
}

const items = products().filter(buyable);
const bySlug = new Map(items.map((p) => [p.slug, p]));
/** Món AI được phép gợi ý mua. */
export const catalogItem = (slug: string): Product | undefined => bySlug.get(slug);

const lessons = new Map(course().flatMap((c) => c.lessons).map((l) => [l.href, l.title]));
const recipes = new Map(presets.map((p) => [p.id, p]));
export const lessonTitle = (href: string) => lessons.get(href);
export const recipeName = (id: string) => recipes.get(id)?.name;

/** Tên công thức và bài học cho trang kết quả: đường dẫn hoặc mã sang tên. */
export function linkTitles(): { recipes: Record<string, string>; lessons: Record<string, string> } {
  return { recipes: Object.fromEntries([...recipes].map(([id, p]) => [id, p.name])), lessons: Object.fromEntries(lessons) };
}

// Dòng thông số không giúp chọn món
const DROP = new Set(["dimensionsMm", "sensorSize", "apertureMin", "ossModes", "diameterMm", "lengthMm", "filterMm", "rearFilterMm", "video1080", "sensorType", "weightWithBatteryG", "voltageV"]);

function line(p: Product): string {
  const specs = Object.entries<unknown>({ ...specsOf(p), battery: p.kind === "camera" ? batteryOf(p) : null })
    .filter(([k, v]) => v != null && v !== false && !DROP.has(k) && !(Array.isArray(v) && !v.length))
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join("/") : v}`);
  const i = productIntro(p.slug);
  const vnd = (prices.items as Record<string, number>)[p.slug];
  return [p.slug, p.name, p.group, vnd && `${Math.round(vnd / 1e5) / 10} triệu`, specs.join(" "), i && `${i.segment} ${i.audience} ${i.best}`].filter(Boolean).join(" | ");
}

/** Chữ danh mục, giống nhau ở mọi lượt để dùng lại bộ nhớ đệm của API. */
export function catalogText(): string {
  const of = (kind: string) => items.filter((p) => p.kind === kind).map(line).join("\n");
  return [
    `<kits>\n${prices.kits.map(([body, lens, vnd]) => `${body} + ${lens} | ${Math.round(Number(vnd) / 1e5) / 10} triệu cả bộ`).join("\n")}\n</kits>`,
    `<cameras>\n${of("camera")}\n</cameras>`,
    `<lenses>\n${of("lens")}\n</lenses>`,
    `<accessories>\n${of("accessory")}\n</accessories>`,
    `<recipes>\n${[...recipes.values()].map((r) => `${r.id} | ${r.name} | ${recipeScenes(r.id).join(", ")} | ${r.description_vi.split("\n")[0]}`).join("\n")}\n</recipes>`,
    `<lessons>\n${[...lessons].map(([href, title]) => `${href} | ${title}`).join("\n")}\n</lessons>`,
  ].join("\n\n");
}
