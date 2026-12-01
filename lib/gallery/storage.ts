/**
 * Ảnh Gallery trên R2 (binding GALLERY, wrangler.jsonc). Chỉ server.
 * web/<dự án>/<id>.jpg: bản cạnh dài 1920px, giữ lâu dài.
 * originals/<dự án>/<id>.jpg: file gốc, luật vòng đời của bucket xóa sau 3 ngày (ORIGINAL_TTL_HOURS).
 * `next dev`: getCloudflareContext({ async: true }) dựng R2 giả trên máy (wrangler), không đụng bucket thật.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** Phần R2 Gallery dùng (đủ để khỏi cần @cloudflare/workers-types). */
export interface R2ObjectLike {
  body: ReadableStream;
  size: number;
  httpEtag: string;
  httpMetadata?: { contentType?: string };
}
export interface R2BucketLike {
  put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectLike | null>;
  delete(keys: string | string[]): Promise<void>;
}

export async function galleryBucket(): Promise<R2BucketLike | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    return ((env as Record<string, unknown>).GALLERY as R2BucketLike | undefined) ?? null;
  } catch {
    return null;
  }
}

export const webKey = (project: string, id: string) => `web/${project}/${id}.jpg`;
export const originalKey = (project: string, id: string) => `originals/${project}/${id}.jpg`;

/** Khóa ảnh web hợp lệ (chặn đọc thư mục originals/ qua đường dẫn ảnh công khai). */
export const isWebKey = (key: string) => /^web\/[a-z0-9-]+\/[0-9a-f-]{36}\.jpg$/.test(key);
