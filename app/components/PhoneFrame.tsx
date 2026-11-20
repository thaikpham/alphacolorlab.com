"use client";

import { useLayoutEffect, useRef, useState } from "react";

// Khung iPhone 18 Pro Max theo pt (1px = 1pt): màn 440×956, viền đen 7, khung kim loại 8.45 (tổng 78.0×163.4 mm), Dynamic Island 83×37 cách mép 11, app 440×894 nằm sau thanh trạng thái 62. Không có token cho kích thước phần cứng nên giữ ở đây; màu lấy từ --device-* trong globals.css.
const SCREEN_W = 440;
const SCREEN_H = 956;
const SCREEN_R = 55;
const BEZEL = 7;
const RIM = 8.45;
const INSET = BEZEL + RIM;
const OUTER_W = SCREEN_W + 2 * INSET;
const OUTER_H = SCREEN_H + 2 * INSET;
const STATUS_H = 62;
const APP_H = SCREEN_H - STATUS_H;
const EAR_W = (SCREEN_W - 83) / 2;
const BUTTON = 3; // phím cạnh nhô ra ngoài khung
const SHADOW_PAD = 12; // chừa chỗ cho bóng đổ để không bị cắt ngang
const FULL_W = OUTER_W + 2 * (BUTTON + SHADOW_PAD);

// Ẩn thanh cuộn trong iframe cùng origin: app /console-app không đổi, chỉ thêm style khi tải xong.
const NO_SCROLLBAR_ID = "phone-frame-noscroll";
const NO_SCROLLBAR_CSS = "*{scrollbar-width:none!important}*::-webkit-scrollbar{display:none!important}";

/** Khung điện thoại của /console. children (iframe app) nằm trong màn 440×894 dưới thanh trạng thái. Thu nhỏ bằng transform cho vừa cả bề ngang lẫn phần chiều cao còn lại của cửa sổ. */
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      // Theo cửa sổ, không theo ô chứa: ô giữa lưới /console co theo chính khung (auto), đo ô sẽ thành vòng lặp.
      const byWidth = (document.documentElement.clientWidth - 32) / FULL_W;
      // Cao hết cửa sổ, chừa 12px trên dưới (/console không có thanh trên, khung căn giữa dọc)
      const byHeight = Math.max(320, innerHeight - 24) / OUTER_H;
      setScale(Math.min(1, byWidth, byHeight));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      removeEventListener("resize", fit);
    };
  }, []);

  useLayoutEffect(() => {
    const frame = ref.current?.querySelector("iframe");
    if (!frame) return;
    const hide = () => {
      const doc = frame.contentDocument;
      if (!doc || doc.getElementById(NO_SCROLLBAR_ID)) return;
      const style = doc.createElement("style");
      style.id = NO_SCROLLBAR_ID;
      style.textContent = NO_SCROLLBAR_CSS;
      doc.head.append(style);
    };
    hide();
    frame.addEventListener("load", hide);
    return () => frame.removeEventListener("load", hide);
  }, []);

  return (
    <div ref={ref} className="flex justify-center overflow-x-clip" style={{ width: FULL_W * scale, height: OUTER_H * scale }}>
      <div className="relative shrink-0 origin-top" style={{ width: OUTER_W, height: OUTER_H, transform: `scale(${scale})` }}>
        {/* Phím cạnh: action, âm lượng bên trái; nguồn bên phải */}
        <span aria-hidden="true" className="absolute" style={{ left: -BUTTON, top: 150, width: BUTTON, height: 32, borderRadius: 2, background: "var(--device-metal)" }} />
        <span aria-hidden="true" className="absolute" style={{ left: -BUTTON, top: 210, width: BUTTON, height: 60, borderRadius: 2, background: "var(--device-metal)" }} />
        <span aria-hidden="true" className="absolute" style={{ left: -BUTTON, top: 280, width: BUTTON, height: 60, borderRadius: 2, background: "var(--device-metal)" }} />
        <span aria-hidden="true" className="absolute" style={{ right: -BUTTON, top: 240, width: BUTTON, height: 100, borderRadius: 2, background: "var(--device-metal)" }} />

        {/* Khung kim loại với viền sáng 1px và bóng đổ */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            borderRadius: SCREEN_R + INSET,
            background: "var(--device-metal)",
            boxShadow: `var(--device-shadow), inset 0 0 0 1px var(--device-rim)`,
          }}
        />

        {/* Viền đen quanh màn */}
        <div
          aria-hidden="true"
          className="absolute"
          style={{ left: RIM, top: RIM, right: RIM, bottom: RIM, borderRadius: SCREEN_R + BEZEL, background: "var(--device-black)" }}
        />

        {/* Màn hình */}
        <div className="absolute overflow-hidden bg-bg text-label" style={{ left: INSET, top: INSET, width: SCREEN_W, height: SCREEN_H, borderRadius: SCREEN_R }}>
          <div aria-hidden="true" className="absolute top-0 left-0 z-10 flex items-center justify-center text-subhead font-semibold" style={{ width: EAR_W, height: STATUS_H }}>
            9:41
          </div>
          <div aria-hidden="true" className="absolute top-0 z-10 flex items-center justify-center text-label" style={{ right: 0, width: EAR_W, height: STATUS_H, gap: 6 }}>
            <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor">
              <rect x="0" y="8" width="3" height="4" rx="1" />
              <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
              <rect x="10" y="3" width="3" height="9" rx="1" />
              <rect x="15" y="0" width="3" height="12" rx="1" />
            </svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
              <path d="M8 11.6 3.1 6.7a6.9 6.9 0 0 1 9.8 0z" />
            </svg>
            <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
              <rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" />
              <rect x="2" y="2" width="18.5" height="9" rx="2" fill="currentColor" />
              <path d="M24.5 4.5v4a2 2 0 0 0 0-4z" fill="currentColor" />
            </svg>
          </div>

          {/* Nội dung app: iframe 440×894 dưới thanh trạng thái */}
          <div className="absolute left-0 overflow-hidden" style={{ top: STATUS_H, width: SCREEN_W, height: APP_H }}>
            {children}
          </div>

          {/* Dynamic Island */}
          <div aria-hidden="true" className="absolute z-20" style={{ left: EAR_W, top: 11, width: 83, height: 37, borderRadius: 19, background: "var(--device-black)" }} />

          {/* Thanh chỉ báo Home */}
          <div aria-hidden="true" className="pointer-events-none absolute z-20 bg-label" style={{ left: (SCREEN_W - 134) / 2, bottom: 8, width: 134, height: 5, borderRadius: 3 }} />
        </div>
      </div>
    </div>
  );
}
