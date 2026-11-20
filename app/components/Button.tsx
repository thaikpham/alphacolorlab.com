import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "glass";

// Nút dùng chung: cao h-11 (chạm ≥ 44px), nhấn co theo .press (globals.css, M6). Vòng focus lấy từ token ở globals.css.
const BASE = "press inline-flex h-11 items-center gap-2 rounded-full px-5 text-subhead font-semibold disabled:opacity-40";
const VARIANT: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent/90",
  secondary: "bg-fill text-label hover:bg-fill-strong",
  // Kính chỉ cho lớp nổi (L1), không dùng trên nội dung.
  glass: "glass text-label",
};

export function buttonClass(variant: Variant = "secondary", extra?: string) {
  return [BASE, VARIANT[variant], extra].filter(Boolean).join(" ");
}

export function Button({ variant = "secondary", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button {...props} className={buttonClass(variant, className)} />;
}
