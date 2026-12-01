/**
 * Nộp một ảnh vào dự án Gallery. multipart/form-data:
 * project (slug), code (mã tham dự), token (khóa thí sinh của trình duyệt), name, store, situation (ô T1…, bỏ trống khi dự án nộp tự do),
 * original (file gốc JPEG), web (bản 1920px do trình duyệt nén).
 * EXIF và cờ cảnh báo đọc lại từ file gốc trên server, không tin số liệu trình duyệt gửi. Nộp lại cùng ô thì thay ảnh cũ.
 */
import { readExif, jpegSize, cameraKey } from "@/lib/gallery/exif";
import { photoFlags, submitState, takenAtMs } from "@/lib/gallery/checks";
import { getProject, saveContestant, contestantPhotos, insertPhoto, deletePhotoRow, galleryConfigured } from "@/lib/gallery/db";
import { galleryBucket, webKey, originalKey } from "@/lib/gallery/storage";
import { normalizeCode, sha256Hex, validToken } from "@/lib/gallery/secret";
import { LONG_EDGE, MAX_ORIGINAL_BYTES, MAX_WEB_BYTES, ORIGINAL_TTL_HOURS } from "@/lib/gallery/types";
import { publicPhoto } from "@/lib/gallery/publicPhoto";

const fail = (error: string, status = 400) => Response.json({ error }, { status });
const text = (v: FormDataEntryValue | null, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");

export async function POST(req: Request) {
  if (!galleryConfigured()) return fail("not-configured", 503);
  const bucket = await galleryBucket();
  if (!bucket) return fail("not-configured", 503);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("file");
  }

  const project = await getProject(text(form.get("project"), 80));
  if (!project) return fail("project", 404);
  const state = submitState(project);
  if (state !== "open") return fail(state, 403);
  if ((await sha256Hex(normalizeCode(text(form.get("code"), 64)))) !== project.access_code_hash) return fail("code", 403);

  const token = form.get("token");
  if (!validToken(token)) return fail("token");
  const name = text(form.get("name"), 80);
  if (!name) return fail("name");
  const store = text(form.get("store"), 120) || null;

  const situation = text(form.get("situation"), 16) || null;
  if (project.situations) {
    if (!situation || !project.situations.some((s) => s.code === situation)) return fail("situation");
  } else if (situation) return fail("situation");

  const original = form.get("original");
  const web = form.get("web");
  if (!(original instanceof File) || !(web instanceof File)) return fail("file");
  if (original.size > MAX_ORIGINAL_BYTES || web.size > MAX_WEB_BYTES) return fail("too-big", 413);
  const originalBytes = new Uint8Array(await original.arrayBuffer());
  const webBytes = new Uint8Array(await web.arrayBuffer());
  const size = jpegSize(webBytes);
  if (!jpegSize(originalBytes) || !size || Math.max(size.width, size.height) > LONG_EDGE) return fail("file");

  const contestant = await saveContestant(project.id, await sha256Hex(token), name, store);
  const mine = await contestantPhotos(contestant.id);
  const replaced = situation ? mine.find((p) => p.situation === situation) : undefined;
  if (!situation && mine.length >= project.max_photos) return fail("full", 409);

  const exif = readExif(originalBytes);
  const id = crypto.randomUUID();
  const wKey = webKey(project.slug, id);
  const oKey = originalKey(project.slug, id);
  await bucket.put(wKey, webBytes, { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
  await bucket.put(oKey, originalBytes, { httpMetadata: { contentType: "image/jpeg" } });

  try {
    // Xóa dòng cũ trước: chỉ mục duy nhất (thí sinh, ô) không cho hai ảnh cùng ô
    if (replaced) await deletePhotoRow(replaced.id);
    const at = takenAtMs(exif?.takenAt ?? null);
    const row = await insertPhoto({
      project_id: project.id,
      contestant_id: contestant.id,
      situation,
      web_key: wKey,
      original_key: oKey,
      original_expires_at: new Date(Date.now() + ORIGINAL_TTL_HOURS * 3600_000).toISOString(),
      width: size.width,
      height: size.height,
      camera_model: cameraKey(exif),
      lens_model: exif?.lens ?? null,
      taken_at: at === null ? null : new Date(at).toISOString(),
      exif,
      flags: photoFlags(exif, project),
    });
    if (replaced) await bucket.delete([replaced.web_key, ...(replaced.original_key ? [replaced.original_key] : [])]);
    return Response.json({ photo: publicPhoto(row) });
  } catch (e) {
    console.error("gallery upload", e);
    await bucket.delete([wKey, oKey]);
    return fail("server", 500);
  }
}
