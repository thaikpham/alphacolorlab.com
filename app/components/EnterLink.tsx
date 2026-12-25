"use client";

import Link from "next/link";
import { access, nav } from "@/app/content";
import type { AppId } from "@/lib/constellation";
import { useGear } from "@/lib/gear";
import { setPersonal } from "@/lib/usePersonal";

/** Nút cam vào dự án ở màn đồ thị của trang chủ, góc dưới phải. Đích là app đang xem ở chú giải (`app`), chưa chọn
 * app nào thì Blog (giáo trình cho người mới). Túi đồ đã lưu có món: chữ là "Tối ưu nội dung và Truy cập", bấm thì
 * bật cá nhân hóa theo túi đồ (lib/usePersonal). Túi trống: "Mở <app>". */
export function EnterLink({ app }: { app: AppId | null }) {
  const bag = useGear();
  const hasGear = bag.body.length + bag.lens.length + bag.acc.length > 0;
  const href = `/${app ?? "blog"}`;
  return (
    <Link
      href={href}
      onClick={() => hasGear && setPersonal(true)}
      className="inline-flex h-12 items-center gap-2 rounded-full bg-accent px-7 text-callout font-semibold text-on-accent transition-colors duration-micro ease-ios hover:bg-accent/90"
    >
      {hasGear ? access.optimize : access.open(nav.apps.find((a) => a.href === href)!.label)}
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 8h10M9 4.5L12.5 8 9 11.5" />
      </svg>
    </Link>
  );
}
