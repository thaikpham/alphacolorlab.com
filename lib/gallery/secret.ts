/** Băm mã tham dự và khóa thí sinh (SHA-256 hex, Web Crypto), so khóa giám khảo. Chạy được trên Worker và Node. */

/** Mã tham dự: viết hoa, bỏ khoảng trắng, để "kickoff-south " và "KICKOFF-SOUTH" là một. Khớp upper() trong supabase/gallery.sql. */
export const normalizeCode = (code: string) => code.replace(/\s+/g, "").toUpperCase();

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Khóa thí sinh do trình duyệt sinh (crypto.randomUUID hai lần, bỏ gạch). */
export const validToken = (t: unknown): t is string => typeof t === "string" && /^[A-Za-z0-9_-]{24,128}$/.test(t);

/** So hai chuỗi không dừng sớm ở ký tự khác đầu tiên. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Khóa giám khảo (secret GALLERY_JUDGE_KEY của Worker). Chưa đặt thì không ai vào được trang chấm. */
export function isJudge(key: string | null | undefined): boolean {
  const want = process.env.GALLERY_JUDGE_KEY;
  return !!want && want.length >= 16 && typeof key === "string" && safeEqual(key, want);
}
