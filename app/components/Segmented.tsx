"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

export type SegmentOption<T extends string> = { value: T; label: ReactNode; ariaLabel?: string };

/** Dịch chuyển (px) tối thiểu để một lần chạm thành kéo. Dưới mức này vẫn là nhấn thường. */
const SLOP = 4;

/**
 * Điều khiển segmented dùng chung: rãnh bg-fill p-1, núm bg-card.
 * Bấm và bàn phím: núm trượt theo spring-snappy. Kéo núm: núm đi theo ngón (không chuyển động), thả thì chọn nút gần nhất và nảy theo spring-bouncy (M4, M5).
 * mode "pressed": nhóm nút aria-pressed. mode "radio": radiogroup, nút role="radio" và aria-checked.
 * Reduce Motion: không kéo, núm nhảy tức thì. Nút vẫn là nút gốc nên Tab, Enter và Space giữ nguyên.
 */
export function Segmented<T extends string>({ options, value, onChange, label, mode = "pressed", className = "", optionClass = "" }: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Tên nhóm cho đọc màn hình; bỏ trống khi nhóm không có nhãn sẵn. */
  label?: string;
  mode?: "pressed" | "radio";
  /** Thêm vào rãnh (ví dụ md:max-w-md). */
  className?: string;
  /** Cỡ chữ, chiều cao và hit-area của từng nút. */
  optionClass?: string;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const radio = mode === "radio";
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; x: number; from: number; slot: number; pos: number; moved: boolean } | null>(null);
  /** Vừa kéo xong: click của lần thả (nếu trình duyệt phát ra trên nút) bị bỏ qua. Lần nhấn chuột mới đặt lại. */
  const dragged = useRef(false);
  /** Vị trí núm khi đang kéo (theo số ô); null khi không kéo. */
  const [at, setAt] = useState<number | null>(null);
  /** Núm đang ở chế độ nảy (sau khi thả kéo). Bấm và bàn phím đặt lại snappy. */
  const [bouncy, setBouncy] = useState(false);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (e.button !== 0 || options.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    drag.current = { id: e.pointerId, x: e.clientX, from: index, slot: knob.current?.offsetWidth ?? 0, pos: index, moved: false };
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id || !d.slot) return;
    const dx = e.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(dx) < SLOP) return;
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    d.pos = Math.min(options.length - 1, Math.max(0, d.from + dx / d.slot));
    setAt(d.pos);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>, cancel: boolean) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.moved) return;
    dragged.current = true;
    setAt(null);
    setBouncy(!cancel);
    const next = Math.round(d.pos);
    if (!cancel && next !== index) onChange(options[next].value);
  };
  const shown = at ?? index;
  const motion = at !== null ? "transition-none" : bouncy ? "spring-bouncy" : "spring-snappy";
  return (
    <div
      role={radio ? "radiogroup" : "group"}
      aria-label={label}
      className={`relative grid grid-flow-col auto-cols-fr rounded-full bg-fill p-1 touch-pan-y select-none ${className}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => up(e, false)}
      onPointerCancel={(e) => up(e, true)}
    >
      {/* Núm: rộng bằng một ô (trừ hai lề p-1), dịch bằng transform nên không kéo layout. */}
      <span
        ref={knob}
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 left-1 top-1 rounded-full bg-card shadow-thumb ${motion} motion-reduce:transition-none`}
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${shown * 100}%)` }}
      />
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role={radio ? "radio" : undefined}
            aria-checked={radio ? on : undefined}
            aria-pressed={radio ? undefined : on}
            aria-label={o.ariaLabel}
            onClick={(e) => {
              if (dragged.current && e.detail > 0) return;
              setBouncy(false);
              onChange(o.value);
            }}
            className={`relative z-10 inline-flex min-w-0 items-center justify-center rounded-full ${optionClass} ${
              on ? "font-semibold text-label" : "font-medium text-label hover:text-accent-text"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
