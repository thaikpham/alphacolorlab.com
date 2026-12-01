/** Phần ảnh được gửi về trình duyệt: không có khóa file gốc. Client-safe. */
import type { GalleryExif } from "./exif.ts";
import type { GalleryPhoto, PhotoFlag } from "./types.ts";

export interface PublicPhoto {
  id: string;
  situation: string | null;
  src: string;
  width: number;
  height: number;
  camera: string | null;
  lens: string | null;
  takenAt: string | null;
  exif: GalleryExif | null;
  flags: PhotoFlag[];
  author?: string;
  project?: { slug: string; name: string };
  createdAt: string;
}

/** Đường dẫn ảnh web (app/gallery/anh/[...key]/route.ts đọc từ R2). */
export const photoSrc = (webKey: string) => `/gallery/anh/${webKey}`;

export function publicPhoto(p: GalleryPhoto & { author?: string; project_slug?: string; project_name?: string }): PublicPhoto {
  return {
    id: p.id,
    situation: p.situation,
    src: photoSrc(p.web_key),
    width: p.width,
    height: p.height,
    camera: p.camera_model,
    lens: p.lens_model,
    takenAt: p.exif?.takenAt ?? null,
    exif: p.exif,
    flags: p.flags ?? [],
    author: p.author,
    project: p.project_slug ? { slug: p.project_slug, name: p.project_name ?? "" } : undefined,
    createdAt: p.created_at,
  };
}
