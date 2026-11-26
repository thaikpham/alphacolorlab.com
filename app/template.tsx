import { ViewTransition, type ReactNode } from "react";

// Chuyển trang (M9, P4): template remount theo route nên bọc ở đây, không ở layout. Animation nằm ở globals.css (.page-enter, .page-exit).
// default="none": cập nhật trong trang và chia sẻ phần tử không chạy cross-fade chung.
export default function Template({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}
