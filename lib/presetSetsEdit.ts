// Thao tác thuần trên danh sách bộ M1–M4 cho trang /admin: thêm, nhân bản, xóa, khôi phục, đổi thứ tự, kiểm lỗi từng ô.
// Không thuộc lõi dùng chung với App (lib/app-core/sync-files.json), nên sửa file này không làm đổi coreHash.
import { PRESET_LIMITS, type PresetSet, type SlotDraft } from "./presetSets.ts";
import { toSlug } from "./slug.ts";

/** Cài đặt mặc định của một ô mới hoặc ô đặt lại. */
export const DEFAULT_SLOT_SETTINGS: SlotDraft = {
  mode: "A",
  iso: "auto",
  focus: "AF-C",
  wb: { mode: "awb", priority: "standard", ab: 0, gm: 0 },
};

const ID_RE = /^[a-z0-9-]+$/;

/** Id dạng slug từ chữ bất kỳ, bỏ gạch ngang đầu cuối. Rỗng thì trả fallback. */
export function slugId(s: string, fallback = "bo-moi"): string {
  return toSlug(s, PRESET_LIMITS.id).replace(/^-+|-+$/g, "") || fallback;
}

/** Id chưa ai dùng: base, base-2, base-3… (cắt base để vừa giới hạn id). */
export function uniqueId(base: string, taken: Iterable<string>): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  for (let n = 2; ; n++) {
    const tail = `-${n}`;
    const id = `${base.slice(0, PRESET_LIMITS.id - tail.length).replace(/-+$/, "")}${tail}`;
    if (!used.has(id)) return id;
  }
}

/** Bộ trống: bốn ô cài đặt mặc định, nhãn theo slotName. */
export function blankSet(name: string, taken: Iterable<string>, slotName: (n: number) => string): PresetSet {
  const slot = (n: number) => ({ label: slotName(n), settings: structuredClone(DEFAULT_SLOT_SETTINGS) });
  return { id: uniqueId(slugId(name), taken), name, description: "", slots: [slot(1), slot(2), slot(3), slot(4)] };
}

/** Bản sao sâu của một bộ với tên và id mới; không mang cờ mặc định. */
export function copySet(src: PresetSet, name: string, taken: Iterable<string>): PresetSet {
  const { recommended: _r, ...rest } = structuredClone(src);
  return { ...rest, name, id: uniqueId(slugId(name, `${src.id}-copy`), taken) };
}

/** Chuyển phần tử từ vị trí from sang to. Ngoài phạm vi thì trả nguyên mảng. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return [...list];
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Bỏ phần tử ở index, trả cả phần tử bị bỏ để hoàn tác. */
export function removeAt<T>(list: readonly T[], index: number): { list: T[]; removed: T } {
  return { list: list.filter((_, i) => i !== index), removed: list[index] };
}

/** Chèn lại ở index (kẹp vào cuối nếu mảng đã ngắn hơn). */
export function insertAt<T>(list: readonly T[], item: T, index: number): T[] {
  const i = Math.max(0, Math.min(index, list.length));
  return [...list.slice(0, i), item, ...list.slice(i)];
}

export type FieldError = "required" | "idFormat" | "idTaken" | "handleFormat" | "https" | "url";
export type FieldKey = "name" | "id" | "description" | "authorName" | "authorHandle" | "authorAvatar" | "authorLink" | `slot${0 | 1 | 2 | 3}`;

const urlError = (v: string, protocols: string[]): FieldError | null => {
  try {
    return protocols.includes(new URL(v).protocol) ? null : protocols.length === 1 ? "https" : "url";
  } catch {
    return protocols.length === 1 ? "https" : "url";
  }
};

/**
 * Lỗi từng ô của bộ ở vị trí index, cùng luật với validatePresetSets (lib/presetSets.ts) nhưng trả theo ô để hiện ngay dưới ô.
 * Không kiểm cài đặt ô nhớ: SlotDashboard chỉ cho chọn giá trị hợp lệ; server vẫn kiểm đủ khi lưu.
 */
export function fieldErrors(set: PresetSet, all: readonly PresetSet[], index: number): Partial<Record<FieldKey, FieldError>> {
  const e: Partial<Record<FieldKey, FieldError>> = {};
  if (!set.name.trim()) e.name = "required";
  if (!set.description.trim()) e.description = "required";
  if (!set.id) e.id = "required";
  else if (!ID_RE.test(set.id)) e.id = "idFormat";
  else if (all.some((s, i) => i !== index && s.id === set.id)) e.id = "idTaken";
  const a = set.author;
  if (a) {
    if (!a.name.trim()) e.authorName = "required";
    if (!a.handle) e.authorHandle = "required";
    else if (!ID_RE.test(a.handle)) e.authorHandle = "handleFormat";
    if (a.avatar) {
      const err = urlError(a.avatar, ["https:"]);
      if (err) e.authorAvatar = err;
    }
    if (a.link) {
      const err = urlError(a.link, ["http:", "https:"]);
      if (err) e.authorLink = err;
    }
  }
  set.slots.forEach((s, i) => {
    if (!s.label.trim()) e[`slot${i as 0 | 1 | 2 | 3}`] = "required";
  });
  return e;
}

/** Vị trí các bộ có lỗi ô. */
export function setsWithErrors(all: readonly PresetSet[]): number[] {
  return all.flatMap((s, i) => (Object.keys(fieldErrors(s, all, i)).length > 0 ? [i] : []));
}

/** Lọc theo tên hoặc id, không phân biệt dấu và hoa thường. Trả vị trí gốc. */
export function searchSets(all: readonly PresetSet[], query: string): number[] {
  const q = slugId(query, "");
  return all.flatMap((s, i) => (!q || slugId(s.name, "").includes(q) || s.id.includes(q) ? [i] : []));
}
