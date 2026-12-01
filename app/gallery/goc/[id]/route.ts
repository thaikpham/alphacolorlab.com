/** File gốc của một ảnh, chỉ cho giám khảo (?k=GALLERY_JUDGE_KEY). Quá 3 ngày thì R2 đã xóa: trả 410. */
import { getPhoto } from "@/lib/gallery/db";
import { galleryBucket } from "@/lib/gallery/storage";
import { isJudge } from "@/lib/gallery/secret";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isJudge(new URL(req.url).searchParams.get("k"))) return new Response("Not found", { status: 404 });
  const photo = await getPhoto(id);
  if (!photo?.original_key) return new Response("Not found", { status: 404 });
  const object = await (await galleryBucket())?.get(photo.original_key);
  if (!object) return new Response("Gone", { status: 410 });
  const name = `${photo.situation ?? "anh"}-${photo.id.slice(0, 8)}.jpg`;
  return new Response(object.body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(object.size),
      "Content-Disposition": `inline; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
