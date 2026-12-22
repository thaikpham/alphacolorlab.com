import { course } from "@/lib/blog";
import { CourseTree } from "./CourseIndex";

/** Cột trái của Blog: cây giáo trình 8 chặng (lib/blog.ts course()). Bài viết và ghi chú kiến thức đều nằm trong các chặng. */
export function BlogIndex() {
  return <CourseTree chapters={course()} />;
}
