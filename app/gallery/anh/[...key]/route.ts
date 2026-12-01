/** Ảnh web của Gallery từ R2 (chỉ thư mục web/). Khóa có id ngẫu nhiên nên cache vĩnh viễn được. */
import { galleryBucket, isWebKey } from "@/lib/gallery/storage";

export async function GET(req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!isWebKey(key)) return new Response("Not found", { status: 404 });
  const bucket = await galleryBucket();
  const object = await bucket?.get(key);
  if (!object) return new Response("Not found", { status: 404 });
  if (req.headers.get("if-none-match") === object.httpEtag) return new Response(null, { status: 304 });
  return new Response(object.body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(object.size),
      "Cache-Control": "public, max-age=31536000, immutable",
      ETag: object.httpEtag,
    },
  });
}
