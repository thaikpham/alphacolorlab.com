/**
 * Gallery trên Supabase (REST, không thư viện). Chỉ chạy trên server: dùng khóa secret, không bao giờ vào bundle client.
 * Env: GALLERY_SUPABASE_URL, GALLERY_SUPABASE_SECRET_KEY (secret của Worker). Thiếu env thì đọc trả rỗng, ghi ném lỗi "not-configured".
 */
import { connection } from "next/server";
import type { Contestant, GalleryPhoto, GalleryProject, PhotoCard } from "./types.ts";

function config() {
  const url = process.env.GALLERY_SUPABASE_URL;
  const key = process.env.GALLERY_SUPABASE_SECRET_KEY;
  if (!url || !key) return null;
  // Khóa mới sb_secret_ chỉ đặt ở apikey; khóa service_role kiểu JWT cũ đặt thêm Authorization
  const auth: Record<string, string> = key.startsWith("sb_") ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` };
  return { url: url.replace(/\/$/, ""), auth };
}

export const galleryConfigured = () => config() !== null;

async function rest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const c = config();
  if (!c) throw new Error("not-configured");
  const r = await fetch(`${c.url}/rest/v1/${path}`, {
    ...init,
    headers: { ...c.auth, "Content-Type": "application/json", ...(init.headers as Record<string, string> | undefined) },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`supabase ${r.status}: ${(await r.text()).slice(0, 200)}`);
  if (r.status === 204) return undefined as T;
  const text = await r.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Đọc: thiếu env hay Supabase lỗi thì trả `fallback` để trang vẫn dựng được. */
async function read<T>(path: string, fallback: T): Promise<T> {
  // Dữ liệu đổi theo lượt nộp: luôn đọc lúc có request, không dựng sẵn lúc build
  await connection();
  if (!config()) return fallback;
  try {
    return await rest<T>(path);
  } catch (e) {
    console.error("gallery read", path, e);
    return fallback;
  }
}

const enc = encodeURIComponent;

export const listPublicProjects = () => read<GalleryProject[]>("gallery_projects?select=*&is_public=eq.true&order=created_at.desc", []);

export async function getProject(slug: string): Promise<GalleryProject | null> {
  const rows = await read<GalleryProject[]>(`gallery_projects?select=*&slug=eq.${enc(slug)}&limit=1`, []);
  return rows[0] ?? null;
}

type PhotoRow = GalleryPhoto & { gallery_contestants: { full_name: string } | null; gallery_projects: { slug: string; name: string } | null };
const PHOTO_SELECT = "select=*,gallery_contestants(full_name),gallery_projects(slug,name)";
const toCard = (r: PhotoRow): PhotoCard => {
  const { gallery_contestants, gallery_projects, ...photo } = r;
  return { ...photo, author: gallery_contestants?.full_name ?? "", project_slug: gallery_projects?.slug ?? "", project_name: gallery_projects?.name ?? "" };
};

/** Ảnh của các dự án công khai, mới nhất trước; `camera` lọc theo EXIF Model. */
export async function listPublicPhotos(camera?: string): Promise<PhotoCard[]> {
  const projects = await listPublicProjects();
  if (projects.length === 0) return [];
  const ids = projects.map((p) => p.id).join(",");
  const cam = camera ? `&camera_model=eq.${enc(camera)}` : "";
  const rows = await read<PhotoRow[]>(`gallery_photos?${PHOTO_SELECT}&project_id=in.(${ids})${cam}&order=created_at.desc&limit=500`, []);
  return rows.map(toCard);
}

/** Mọi ảnh của một dự án (kể cả chưa công khai: trang chấm dùng). */
export async function listProjectPhotos(projectId: string): Promise<PhotoCard[]> {
  const rows = await read<PhotoRow[]>(`gallery_photos?${PHOTO_SELECT}&project_id=eq.${enc(projectId)}&order=created_at.desc&limit=1000`, []);
  return rows.map(toCard);
}

export const listContestants = (projectId: string) =>
  read<Contestant[]>(`gallery_contestants?select=id,project_id,full_name,store,created_at&project_id=eq.${enc(projectId)}&order=full_name.asc`, []);

export async function getPhoto(id: string): Promise<GalleryPhoto | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const rows = await read<GalleryPhoto[]>(`gallery_photos?select=*&id=eq.${id}&limit=1`, []);
  return rows[0] ?? null;
}

// Ghi (chỉ route upload gọi)

export async function findContestant(projectId: string, tokenHash: string): Promise<Contestant | null> {
  const rows = await rest<Contestant[]>(`gallery_contestants?select=*&project_id=eq.${enc(projectId)}&token_hash=eq.${enc(tokenHash)}&limit=1`);
  return rows[0] ?? null;
}

export async function saveContestant(projectId: string, tokenHash: string, fullName: string, store: string | null): Promise<Contestant> {
  const rows = await rest<Contestant[]>("gallery_contestants?on_conflict=project_id,token_hash", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({ project_id: projectId, token_hash: tokenHash, full_name: fullName, store }),
  });
  return rows[0];
}

export const contestantPhotos = (contestantId: string) =>
  rest<GalleryPhoto[]>(`gallery_photos?select=*&contestant_id=eq.${enc(contestantId)}&order=created_at.asc`);

export async function insertPhoto(row: Omit<GalleryPhoto, "id" | "created_at">): Promise<GalleryPhoto> {
  const rows = await rest<GalleryPhoto[]>("gallery_photos", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(row),
  });
  return rows[0];
}

export const deletePhotoRow = (id: string) => rest<void>(`gallery_photos?id=eq.${enc(id)}`, { method: "DELETE" });
