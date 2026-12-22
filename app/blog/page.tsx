import { blog, seo } from "@/app/content";
import { CourseOverview } from "@/app/components/CourseIndex";
import { course } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

export const metadata = {
  title: seo.blogTitle,
  description: blog.list.lead,
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
};

// Chưa chọn bài: md+ thấy cây giáo trình bên trái và trang tổng quan bên phải; điện thoại chỉ thấy header và cây (SplitLayout ẩn cột phải).
export default function BlogPage() {
  return <CourseOverview chapters={course()} />;
}
