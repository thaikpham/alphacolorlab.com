"use client";

import { useEffect, useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { account, nav } from "@/app/content";
import { useGear } from "@/lib/gear";
import type { AppId } from "@/lib/constellation";
import { IndexViewSwitch } from "./IndexViewSwitch";
import { PersonalMenuRow } from "./PersonalToggle";

const APP_OF: [string, AppId][] = [["/colors", "colors"], ["/wiki", "wiki"], ["/blog", "blog"], ["/console", "console"], ["/cai-tay", "console"], ["/tao-m1-m4", "console"], ["/bo-m1-m4", "console"]];
const HOME: Record<AppId, string> = { console: "/console", colors: "/colors", wiki: "/wiki", blog: "/blog" };
const appName = (href: string) => nav.apps.find((a) => a.href === href)!.label;

/** App đang mở và nút đồ thị ứng với trang đang xem (id nút = đoạn cuối của URL, xem lib/appGraphs). */
function graphTarget(pathname: string): { app: AppId; href: string } | null {
  const app = APP_OF.find(([p]) => pathname === p || pathname.startsWith(`${p}/`))?.[1];
  if (!app) return null;
  const last = pathname === HOME[app] ? "" : pathname.split("/").pop()!;
  return { app, href: `/do-thi/${app}${last ? `?n=${encodeURIComponent(last)}` : ""}` };
}

/** Nút cài đặt (bánh răng) trên thanh điều hướng, mở menu: hướng dẫn, hồ sơ và túi đồ, xem đồ thị, Danh sách/Lưới của Blog và Product Wiki (IndexViewSwitch, lưu trên máy), "Của tôi / Tất cả" khi túi đồ có món (PersonalMenuRow).
 * Không có tài khoản: mọi thứ lưu trên máy này. Bấm núm Danh sách/Lưới không đóng menu. */
/** previewPersonal (trang chủ): hàng "Nội dung" đọc trạng thái xem trước như đồ thị ở trang chủ (mặc định "Của tôi" khi túi có món). */
export function SettingsButton({ previewPersonal = false }: { previewPersonal?: boolean } = {}) {
  const pathname = usePathname();
  const bag = useGear();
  // id riêng cho mỗi lần mount: hai nút cài đặt cùng trang (nếu có) không trùng id menu
  const menuId = useId();
  // Đổi trang thì đóng menu
  useEffect(() => document.getElementById(menuId)?.hidePopover(), [pathname, menuId]);

  const target = graphTarget(pathname);
  const appLabel = target ? nav.apps.find((a) => a.href === HOME[target.app])!.label : "";
  const item = "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-subhead font-semibold text-label transition-colors duration-micro ease-ios hover:bg-fill";

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        aria-label={account.menu}
        className="grid size-11 shrink-0 place-items-center rounded-full text-label transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10.3 3.3c.4-1.7 2.9-1.7 3.4 0a1.7 1.7 0 0 0 2.6 1.1c1.5-.9 3.3.8 2.4 2.4a1.7 1.7 0 0 0 1.1 2.6c1.7.4 1.7 2.9 0 3.4a1.7 1.7 0 0 0-1.1 2.6c.9 1.5-.8 3.3-2.4 2.4a1.7 1.7 0 0 0-2.6 1.1c-.4 1.7-2.9 1.7-3.4 0a1.7 1.7 0 0 0-2.6-1.1c-1.5.9-3.3-.8-2.4-2.4a1.7 1.7 0 0 0-1.1-2.6c-1.7-.4-1.7-2.9 0-3.4a1.7 1.7 0 0 0 1.1-2.6c-.9-1.5.8-3.3 2.4-2.4a1.7 1.7 0 0 0 2.6-1.1z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
      <nav id={menuId} popover="auto" aria-label={account.menu} className="account-menu glass rounded-card p-2 text-label shadow-floating">
        <p className="px-3 pt-2 pb-3 text-subhead font-semibold">{account.menu}</p>
        <ul className="space-y-0.5 border-t border-separator pt-2">
          <li>
            <Link href="/huong-dan" className={item}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="7" />
                <path d="M10 7v3M10 13h0" />
              </svg>
              <span className="flex-1">{account.help}</span>
            </Link>
          </li>
          <li>
            <Link href="/tai-khoan" className={item}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
                <path d="M3.5 6.5h13v10h-13zM7.5 6.5V4.5h5v2" />
              </svg>
              <span className="flex-1">{account.bag}</span>
              <span className="text-footnote font-semibold text-secondary tabular-nums">{bag.body.length + bag.lens.length + bag.acc.length}</span>
            </Link>
          </li>
          {target && (
            <li>
              <Link href={target.href} className={item}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <circle cx="10" cy="10" r="2" />
                  <circle cx="4" cy="5" r="1.5" />
                  <circle cx="16" cy="6" r="1.5" />
                  <circle cx="6" cy="16" r="1.5" />
                  <path d="M8.3 9L5.3 6M11.9 9.3l2.7-2.4M8.6 11.5l-1.6 3" />
                </svg>
                <span className="flex-1">{target.href.includes("?n=") ? account.graphHere : account.graph(appLabel)}</span>
              </Link>
            </li>
          )}
          <li>
            <div className="mt-2 border-t border-separator pt-2 pb-2">
              <IndexViewSwitch app="blog" label={appName("/blog")} />
              <IndexViewSwitch app="wiki" label={appName("/wiki")} />
              <PersonalMenuRow preview={previewPersonal} />
            </div>
          </li>
        </ul>
      </nav>
    </>
  );
}
