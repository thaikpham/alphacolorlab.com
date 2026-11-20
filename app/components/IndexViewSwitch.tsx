"use client";

import { indexView as T } from "@/app/content";
import { flushSync } from "react-dom";
import { setIndexView, useIndexView, type IndexApp, type IndexView } from "@/lib/indexView";
import { Segmented } from "./Segmented";

const VIEWS: IndexView[] = ["list", "grid"];

/** Danh sách: ba dòng ngang. Lưới: bốn ô vuông 2×2. */
function ViewIcon({ view }: { view: IndexView }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      {view === "list" ? (
        <path d="M3 4h10M3 8h10M3 12h10" />
      ) : (
        <>
          <rect x="3" y="3" width="4" height="4" rx="1" />
          <rect x="9" y="3" width="4" height="4" rx="1" />
          <rect x="3" y="9" width="4" height="4" rx="1" />
          <rect x="9" y="9" width="4" height="4" rx="1" />
        </>
      )}
    </svg>
  );
}

/** Danh sách / Lưới của một app (Blog hoặc Product Wiki), một hàng gọn trong menu cài đặt (SettingsButton): tên app bên trái, hai nút icon bên phải. Lưu trên máy này (lib/indexView). */
export function IndexViewSwitch({ app, label }: { app: IndexApp; label: string }) {
  const view = useIndexView(app);
  // Đổi Danh sách/Lưới cross-fade qua View Transition; Reduce Motion hoặc trình duyệt chưa có thì đổi ngay.
  const choose = (v: IndexView) => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !document.startViewTransition) setIndexView(app, v);
    else document.startViewTransition(() => flushSync(() => setIndexView(app, v)));
  };
  return (
    <div className="flex min-h-11 items-center gap-3 px-3">
      <span className="flex-1 text-subhead font-semibold text-label">{label}</span>
      <Segmented
        label={`${T.label}: ${label}`}
        options={VIEWS.map((v) => ({ value: v, label: <ViewIcon view={v} />, ariaLabel: T[v] }))}
        value={view}
        onChange={choose}
        optionClass="h-9 w-11 after:absolute after:inset-x-0 after:-inset-y-1"
      />
    </div>
  );
}
