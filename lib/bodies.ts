// Thân máy Sony theo slug Product Wiki: máy nào mở hướng dẫn nào. Client-safe, dữ liệu ở sonyBodies (app/content.ts).
import { cameraModels, MENU_ARTICLE, sonyBodies, type ModelId } from "../app/content.ts";

export const bodyOf = (slug: string) => sonyBodies.find((b) => b.slug === slug);

/** "Máy của bạn" khi người dùng có thân máy này: chính nó nếu có hướng dẫn riêng, không thì máy cùng hệ menu (like). */
export function modelOf(slug: string): ModelId | null {
  const b = bodyOf(slug);
  return b?.id ?? b?.like ?? null;
}

/** Bài menu mở đúng bản của thân máy; null khi chưa có bài cho hệ menu đó (máy compact, máy quay). */
export function menuHref(slug: string): string | null {
  const b = bodyOf(slug);
  return b ? `${MENU_ARTICLE}?menu=${b.menu === "legacy" ? "legacy" : "new-gen"}` : null;
}

/** Tên máy đang dùng thay khi thân máy chưa có hướng dẫn riêng. */
export function standIn(slug: string): string | null {
  const b = bodyOf(slug);
  return b?.like ? (cameraModels.find((m) => m.id === b.like)?.name ?? null) : null;
}
