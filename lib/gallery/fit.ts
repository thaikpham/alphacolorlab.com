import { LONG_EDGE } from "./types.ts";

/** Cỡ mới giữ đúng tỉ lệ, cạnh dài tối đa `max` (không phóng to ảnh nhỏ hơn). */
export function fitLongEdge(width: number, height: number, max = LONG_EDGE): { width: number; height: number } {
  const long = Math.max(width, height);
  if (long <= max) return { width, height };
  const s = max / long;
  return { width: Math.round(width * s), height: Math.round(height * s) };
}
