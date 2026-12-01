/** Cờ cảnh báo cho một ảnh nộp: thiếu EXIF, sai máy, không nháy flash, đã qua phần mềm khác, chụp ngoài giờ nộp. Thuần, client-safe. */
import type { GalleryExif } from "./exif.ts";
import { flashFired } from "./exif.ts";
import type { GalleryProject, PhotoFlag } from "./types.ts";

/** Ứng dụng sửa ảnh hay gặp. Máy Sony ghi Software là tên máy kèm firmware ("ZV-E10 v2.01"). */
const EDITORS = /lightroom|photoshop|snapseed|vsco|picsart|meitu|capture one|imaging edge|gimp|instagram|facetune|remini|canva|lumii|polarr|darktable|affinity|luminar|photos? editor|beautyplus|ulike|b612/i;

/** Ảnh đã qua phần mềm khác ngoài máy ảnh (theo thẻ Software). */
export function looksEdited(e: GalleryExif): boolean {
  const sw = e.software?.trim();
  if (!sw) return false;
  if (EDITORS.test(sw)) return true;
  const model = e.model?.trim();
  return !!model && !sw.toUpperCase().startsWith(model.toUpperCase());
}

/** Giờ chụp ra mili giây. Máy không ghi múi giờ thì coi là giờ Việt Nam. */
export function takenAtMs(takenAt: string | null): number | null {
  if (!takenAt) return null;
  const withZone = /[+-]\d{2}:\d{2}$|Z$/.test(takenAt) ? takenAt : `${takenAt}+07:00`;
  const ms = Date.parse(withZone);
  return Number.isNaN(ms) ? null : ms;
}

type Rules = Pick<GalleryProject, "required_model" | "require_flash" | "submit_open_at" | "submit_close_at">;

export function photoFlags(e: GalleryExif | null, rules: Rules): PhotoFlag[] {
  if (!e) return ["no_exif"];
  const flags: PhotoFlag[] = [];
  const want = rules.required_model?.trim().toUpperCase();
  if (want && e.model?.trim().toUpperCase() !== want) flags.push("wrong_model");
  if (rules.require_flash && flashFired(e) !== true) flags.push("no_flash");
  if (looksEdited(e)) flags.push("edited");
  const at = takenAtMs(e.takenAt);
  const from = rules.submit_open_at ? Date.parse(rules.submit_open_at) : null;
  const to = rules.submit_close_at ? Date.parse(rules.submit_close_at) : null;
  if (at !== null && ((from !== null && at < from) || (to !== null && at > to))) flags.push("outside_window");
  return flags;
}

/** Trạng thái nộp của dự án lúc `now`. */
export function submitState(p: Pick<GalleryProject, "submit_open_at" | "submit_close_at">, now = Date.now()): "early" | "open" | "closed" {
  if (p.submit_open_at && now < Date.parse(p.submit_open_at)) return "early";
  if (p.submit_close_at && now > Date.parse(p.submit_close_at)) return "closed";
  return "open";
}
