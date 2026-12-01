/** Kiểu dữ liệu chung của Gallery: dự án (folder), thí sinh, ảnh. Khớp bảng trong supabase/gallery.sql. Client-safe. */
import type { GalleryExif } from "./exif.ts";

/** Một ô nộp ảnh của cuộc thi, ví dụ { code: "T1", label: "Thiếu sáng" }. */
export interface Situation {
  code: string;
  label: string;
}

export interface GalleryProject {
  id: string;
  slug: string;
  name: string;
  /** Chỉ server. Không gửi xuống trình duyệt (dùng publicProject). */
  access_code_hash: string;
  /** Máy yêu cầu (so với EXIF Model, không phân biệt hoa thường). null: máy nào cũng được. */
  required_model: string | null;
  require_flash: boolean;
  /** ISO. Ngoài khoảng này không nộp được, và ảnh chụp ngoài khoảng bị gắn cờ. */
  submit_open_at: string | null;
  submit_close_at: string | null;
  /** Hiện trong /gallery cho mọi người. Cuộc thi để false tới khi công bố. */
  is_public: boolean;
  /** Có thì mỗi người nộp đúng một ảnh mỗi ô; null thì nộp tự do tới max_photos ảnh. */
  situations: Situation[] | null;
  max_photos: number;
  created_at: string;
}

export type PhotoFlag = "no_exif" | "wrong_model" | "no_flash" | "edited" | "outside_window";

export interface GalleryPhoto {
  id: string;
  project_id: string;
  contestant_id: string;
  situation: string | null;
  web_key: string;
  original_key: string | null;
  original_expires_at: string | null;
  width: number;
  height: number;
  camera_model: string | null;
  lens_model: string | null;
  taken_at: string | null;
  exif: GalleryExif | null;
  flags: PhotoFlag[];
  created_at: string;
}

export interface Contestant {
  id: string;
  project_id: string;
  full_name: string;
  store: string | null;
  created_at: string;
}

/** Ảnh kèm tên người chụp và dự án, dùng cho lưới ảnh. */
export interface PhotoCard extends GalleryPhoto {
  author: string;
  project_slug: string;
  project_name: string;
}

/** Dự án gửi xuống trình duyệt: bỏ mã băm. */
export type PublicProject = Omit<GalleryProject, "access_code_hash">;
export function publicProject(p: GalleryProject): PublicProject {
  const { access_code_hash: _hash, ...rest } = p;
  void _hash;
  return rest;
}

export const LONG_EDGE = 1920;
/** Giờ lưu file gốc (luật vòng đời R2 cho thư mục originals/ phải trùng). */
export const ORIGINAL_TTL_HOURS = 72;
export const MAX_ORIGINAL_BYTES = 40 * 1024 * 1024;
export const MAX_WEB_BYTES = 4 * 1024 * 1024;
