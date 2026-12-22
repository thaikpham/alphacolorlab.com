/** Phần "Trên máy của bạn" của bài học: cách làm trên từng máy, công thức màu Color Bank hợp bài và lối sang Tạo bộ M1–M4. Chỉ chạy trên server (đọc cả bảng công thức). Dữ liệu ở data/apply.json. */
import data from "../data/apply.json" with { type: "json" };
import presets from "./zve10/presets.ts";
import type { ModelId } from "../app/content.ts";

type Entry = Record<ModelId, string> & { recipes?: string[]; console?: boolean };
export type Apply = { tips: Record<ModelId, string>; recipes: { href: string; title: string }[]; console: boolean };

export const rawApply = data as unknown as Record<string, Entry>;

export function applyOf(href: string): Apply | undefined {
  const e = rawApply[href];
  if (!e) return undefined;
  return {
    tips: { zve10: e.zve10, a6400: e.a6400, a7c2: e.a7c2 },
    recipes: (e.recipes ?? []).map((id) => {
      const p = presets.find((x) => x.id === id);
      if (!p) throw new Error(`apply.json: ${href} trỏ tới công thức không có: ${id}`);
      return { href: `/colors/${id}`, title: p.name };
    }),
    console: !!e.console,
  };
}
