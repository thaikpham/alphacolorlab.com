import { course } from "@/lib/blog";
import { CourseIndex } from "./CourseIndex";

/** Index của /blog: giáo trình 8 chặng (lib/blog.ts course()). Bài viết và ghi chú kiến thức đều nằm trong các chặng. */
export function BlogIndex() {
  return <CourseIndex chapters={course()} />;
}
