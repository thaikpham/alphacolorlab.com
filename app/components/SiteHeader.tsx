"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useWideBrowse } from "@/lib/indexView";
import { AppNav } from "./AppNav";

const subscribeScroll = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
};
/** Đã cuộn khỏi đầu trang: lúc đó nội dung chạy dưới thanh kính nên viền dưới mới hiện. Đầu trang viền trong suốt, chiều cao không đổi. */
const useScrolled = () => useSyncExternalStore(subscribeScroll, () => window.scrollY > 0, () => false);

/** Thanh trên cùng dưới lg; landing ("/") không có. Từ lg tìm kiếm và avatar nằm trong thanh dọc AppSidebar,
 * trừ Blog và Wiki ở Lưới và /admin (`wide`): thanh này hiện cả từ lg (`site-nav-wide`, CSS trong globals.css). */
export function SiteHeader() {
  const pathname = usePathname();
  const wide = useWideBrowse(pathname);
  const scrolled = useScrolled();
  if (pathname === "/" || pathname === "/console") return null; // /console: chỉ launcher nổi trên nền (ConsoleLauncher), cài đặt nằm trong app
  return (
    <header className={`site-nav sticky top-0 z-50 ${wide ? "site-nav-wide" : "lg:hidden"} glass border-b ${scrolled ? "border-separator" : "border-transparent"}`}>
      <AppNav />
    </header>
  );
}
