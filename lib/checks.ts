"use client";

import { useSyncExternalStore } from "react";

/** Dấu tick của danh sách kiểm trong bài viết, chỉ lưu trên máy này. Mỗi dấu là `<id bài>#<mã của câu>`: câu bị sửa thì mất dấu, đổi thứ tự câu thì giữ. */
export const MAX_CHECKS = 1000;
const KEY = "article-checks";
const EVENT = "article-checks";
const EMPTY: string[] = [];
const MARK = /^[a-z0-9-]{1,100}#[a-z0-9]{1,7}$/;

/** Mã ngắn của một câu (FNV-1a 32 bit, cơ số 36). */
export function checkId(articleId: string, text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return `${articleId}#${(h >>> 0).toString(36)}`;
}

/** localStorage là dữ liệu cũ hoặc bị sửa tay: chỉ nhận dấu đúng dạng, bỏ trùng, tối đa 1000. */
export function parseChecks(raw: string | null): string[] {
  try {
    const list: unknown = JSON.parse(raw ?? "");
    if (!Array.isArray(list)) return EMPTY;
    const valid = list.filter((x): x is string => typeof x === "string" && MARK.test(x));
    return [...new Set(valid)].slice(0, MAX_CHECKS);
  } catch {
    return EMPTY;
  }
}

export function toggleCheck(list: string[], mark: string): string[] {
  if (list.includes(mark)) return list.filter((x) => x !== mark);
  return MARK.test(mark) && list.length < MAX_CHECKS ? [...list, mark] : list;
}

let raw: string | null | undefined;
let cached = EMPTY;
function snapshot(): string[] {
  const r = localStorage.getItem(KEY);
  if (r !== raw) { raw = r; cached = parseChecks(r); }
  return cached;
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

/** Đọc lại bộ nhớ ngay lúc ghi: hai tab không ghi đè nhau. */
export function markCheck(mark: string) {
  localStorage.setItem(KEY, JSON.stringify(toggleCheck(snapshot(), mark)));
  window.dispatchEvent(new Event(EVENT));
}

export function useChecks(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}
