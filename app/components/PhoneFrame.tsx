"use client";

import { useEffect, useRef, useState } from "react";

// Khung Android của design v21 (design/v21/SPEC.md §3.1): 412×915, không bo góc, không viền. Thanh trạng thái 36px và thanh cử chỉ 24px; app nằm giữa, viewport 412×855. Không có token cho kích thước phần cứng nên giữ ở đây.
const W = 412;
const H = 915;

/** Khung điện thoại của /console. Khung vẽ thanh trạng thái (9:41, pin 86%) và thanh cử chỉ; children (iframe app) nằm giữa và luôn render ở 412px. Thu nhỏ bằng transform theo bề ngang, và theo chiều cao từ md (vừa phần màn hình còn lại). */
export default function PhoneFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const byWidth = el.clientWidth / W;
      const byHeight = matchMedia("(min-width: 48rem)").matches
        ? Math.max(320, innerHeight - el.getBoundingClientRect().top - 16) / H
        : Infinity;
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

  return (
    <div ref={ref} className="flex w-full justify-center" style={{ height: H * scale }}>
      <div className="flex shrink-0 origin-top flex-col bg-bg text-label shadow-card" style={{ width: W, height: H, transform: `scale(${scale})` }}>
        <div aria-hidden="true" className="flex h-9 shrink-0 items-center justify-between px-6 text-subhead font-semibold">
          <span>9:41</span>
          <span className="flex items-center gap-1.5">
            <span>86%</span>
            <span className="flex h-2.75 w-5.5 border-label p-px" style={{ borderWidth: 1.5, borderRadius: 3 }}>
              <span className="h-full w-3/4 bg-label" style={{ borderRadius: 1 }} />
            </span>
          </span>
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
        <div aria-hidden="true" className="flex h-6 shrink-0 items-center justify-center bg-card">
          <span className="h-1 w-27 rounded-full bg-label" />
        </div>
      </div>
    </div>
  );
}
