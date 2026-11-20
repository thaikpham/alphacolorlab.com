"use client";

import type { ReactNode } from "react";

export type SegmentOption<T extends string> = { value: T; label: ReactNode; ariaLabel?: string };

/**
 * Điều khiển segmented dùng chung: rãnh bg-fill p-1, núm bg-card trượt bằng transform theo spring-snappy.
 * mode "pressed": nhóm nút aria-pressed. mode "radio": radiogroup, nút role="radio" và aria-checked.
 * Reduce Motion: núm nhảy tức thì. Nút vẫn là nút gốc nên Tab, Enter và Space giữ nguyên.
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
  return (
    <div role={radio ? "radiogroup" : "group"} aria-label={label} className={`relative grid grid-flow-col auto-cols-fr rounded-full bg-fill p-1 ${className}`}>
      {/* Núm: rộng bằng một ô (trừ hai lề p-1), dịch bằng transform nên không kéo layout. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 left-1 top-1 rounded-full bg-card shadow-thumb spring-snappy motion-reduce:transition-none"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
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
            onClick={() => onChange(o.value)}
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
