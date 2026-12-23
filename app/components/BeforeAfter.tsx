"use client";

import Image from "next/image";
import { useState } from "react";

/** Hai ảnh chồng nhau, kéo để so sánh. Thanh trượt gốc của trình duyệt phủ lên ảnh nên bàn phím và trình đọc màn hình dùng được. */
export function BeforeAfter({ before, after, labels }: { before: string; after: string; labels: { before: string; after: string; slide: string } }) {
  const [at, setAt] = useState(50);
  const tag = "pointer-events-none absolute bottom-3 rounded-badge bg-card px-2 py-1 text-footnote font-semibold text-label";
  return (
    <div className="relative aspect-[3/2] overflow-hidden rounded-card bg-fill-strong has-focus-visible:ring-2 has-focus-visible:ring-accent">
      <Image src={after} alt={labels.after} fill unoptimized loading="eager" className="object-cover" />
      <Image src={before} alt={labels.before} fill unoptimized loading="eager" className="object-cover" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }} />
      <span className={`${tag} left-3`}>{labels.before}</span>
      <span className={`${tag} right-3`}>{labels.after}</span>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-card" style={{ left: `${at}%` }}>
        <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-card text-label shadow-thumb">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7 6l-4 4 4 4M13 6l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
      <input type="range" min={0} max={100} value={at} aria-label={labels.slide} onChange={(e) => setAt(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0" />
    </div>
  );
}
