import { colorBank } from "@/app/content";
import presets from "@/lib/zve10/presets";
import { SITE_URL } from "@/lib/site";
import RecipeDetailPage from "./[slug]/page";

/** Công thức mở sẵn ở cột phải khi chưa chọn gì (chủ dự án 2026-11-20). */
const DEFAULT_SLUG = "pp-001";

export const metadata = {
  title: "Color Bank · Thư viện công thức",
  description: colorBank.list.lead(presets.length),
  alternates: {
    canonical: `${SITE_URL}/colors`,
  },
};

// Chưa chọn gì: từ md cột phải hiện sẵn PP-001 (h1 là tên công thức). Dưới md cột phải ẩn (SplitLayout), điện thoại thấy header + index của layout.
export default function ColorsPage() {
  return <RecipeDetailPage params={Promise.resolve({ slug: DEFAULT_SLUG })} />;
}
