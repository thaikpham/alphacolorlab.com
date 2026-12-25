"use client";

import { setModel, type ModelId } from "@/lib/model";

/** Nút chuyển sang một máy, ví dụ "Tôi dùng ZV-E10" ở khối bộ M1–M4 khi máy đang chọn chưa có file. */
export function UseModelButton({ id, children }: { id: ModelId; children: React.ReactNode }) {
  return (
    <button type="button" onClick={() => setModel(id)} className="h-11 rounded-full bg-accent/10 px-5 text-subhead font-semibold text-accent-text transition-colors duration-micro ease-ios hover:bg-accent/15">
      {children}
    </button>
  );
}
