import { blog } from "@/app/content";
import { SplitLayout } from "@/app/components/SplitLayout";
import { BlogIndex } from "@/app/components/BlogIndex";

// Blog luôn 2 cột (chủ dự án 2026-12-22): cây giáo trình bên trái, nội dung bên phải. Không có chế độ Lưới.
export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <SplitLayout header={<h1 className="text-display font-light">{blog.list.title}</h1>} index={<BlogIndex />}>
      {children}
    </SplitLayout>
  );
}
