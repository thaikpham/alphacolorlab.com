/**
 * Bài đã nộp của thí sinh trên trình duyệt này (theo khóa thí sinh). POST { project, code, token } để khóa không nằm trong URL; sai mã tham dự thì 403.
 * Có thêm photoId thì xóa ảnh đó (chỉ khi dự án còn mở nộp).
 */
import { getProject, findContestant, contestantPhotos, deletePhotoRow, galleryConfigured } from "@/lib/gallery/db";
import { submitState } from "@/lib/gallery/checks";
import { galleryBucket } from "@/lib/gallery/storage";
import { normalizeCode, sha256Hex, validToken } from "@/lib/gallery/secret";
import { publicPhoto } from "@/lib/gallery/publicPhoto";

const fail = (error: string, status = 400) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!galleryConfigured()) return fail("not-configured", 503);
  let body: { project?: unknown; code?: unknown; token?: unknown; deleteId?: unknown };
  try {
    body = await req.json();
  } catch {
    return fail("body");
  }
  if (typeof body.project !== "string" || typeof body.code !== "string" || !validToken(body.token)) return fail("body");
  const project = await getProject(body.project);
  if (!project) return fail("project", 404);
  // Sai mã thì không cho biết gì thêm về dự án
  if ((await sha256Hex(normalizeCode(body.code))) !== project.access_code_hash) return fail("code", 403);
  const contestant = await findContestant(project.id, await sha256Hex(body.token));
  if (!contestant) return Response.json({ contestant: null, photos: [] });
  let photos = await contestantPhotos(contestant.id);

  if (typeof body.deleteId === "string") {
    if (submitState(project) !== "open") return fail("closed", 403);
    const target = photos.find((p) => p.id === body.deleteId);
    if (!target) return fail("photo", 404);
    await deletePhotoRow(target.id);
    const bucket = await galleryBucket();
    await bucket?.delete([target.web_key, ...(target.original_key ? [target.original_key] : [])]);
    photos = photos.filter((p) => p.id !== target.id);
  }

  return Response.json({
    contestant: { name: contestant.full_name, store: contestant.store },
    photos: photos.map(publicPhoto),
  });
}
