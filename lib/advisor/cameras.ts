/** Dữ kiện của mọi máy ảnh trong Product Wiki, để so với câu trả lời. Chỉ server; trang /wiki/tu-van truyền cameraPool() xuống trình duyệt.
 * data/advisor-cameras.json giữ những điều data/products.json chưa ghi: bậc máy, đời lấy nét, kính ngắm, màn hình xoay, cổng micro, khe thẻ, ống liền thân. */
import table from "../../data/advisor-cameras.json" with { type: "json" };
import { products, type Product } from "../wiki.ts";
import { catalogItem, takesLenses } from "./catalog.ts";
import { covers } from "./check.ts";
import type { CameraFacts } from "./fit.ts";
import { setPrice } from "./prices.ts";

const SENSOR: Record<string, number> = { "1/2.3 inch": 0, "1.0 inch": 1, "aps-c": 2, "full-frame": 3 };
type Row = Omit<CameraFacts, "slug" | "sensor" | "grams" | "stab" | "from">;
const LENSES = products().filter((p) => p.kind === "lens" && catalogItem(p.slug));

export function factsOf(p: Product): CameraFacts {
  const row = (table as unknown as Record<string, Row>)[p.slug];
  if (!row) throw new Error(`data/advisor-cameras.json thiếu máy ${p.slug}`);
  const s = p.specs as Record<string, unknown>;
  // Trang thông số của Cinema Line không có dòng chống rung ở data/products.json: FX3 và FX30 có chống rung trong thân
  const stab = (s.stabilization as CameraFacts["stab"] | undefined) ?? (p.group === "cinema" && row.for !== "crew" ? "ibis" : "none");
  const sets = (takesLenses(p) ? LENSES.filter((l) => covers(l, p)).map((l) => setPrice(p.slug, l.slug)) : [setPrice(p.slug)]).filter((x) => x !== undefined);
  return { slug: p.slug, sensor: SENSOR[String(s.sensorFormat)] ?? 2, grams: Number(s.weightWithBatteryG ?? s.weightG ?? 0), stab, ...(sets.length ? { from: Math.min(...sets) / 1e6 } : {}), ...row };
}

const all = products().filter((p) => p.kind === "camera").map(factsOf);
const bySlug = new Map(all.map((c) => [c.slug, c]));
/** Mọi máy được tư vấn: cả Product Wiki, trừ máy quay quá chuyên nghiệp (catalog.ts). */
export const cameras = (): CameraFacts[] => all.filter((c) => catalogItem(c.slug));
/** Bản gửi xuống trình duyệt, không kèm chuyện máy nào bán chạy. */
export const cameraPool = (): CameraFacts[] => cameras().map(({ shop: _, ...c }) => c);
export const cameraFacts = (slug: string): CameraFacts => bySlug.get(slug)!;
/** Số món trong Product Wiki, để trang hỏi nói đang so với bao nhiêu món. */
export const wikiCounts = () => ({ lens: products().filter((p) => p.kind === "lens").length, accessory: products().filter((p) => p.kind === "accessory").length });
