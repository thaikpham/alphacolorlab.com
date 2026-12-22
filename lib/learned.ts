"use client";

import { useSyncExternalStore } from "react";

/** Bài đã học trong giáo trình Blog: đường dẫn bài, chỉ lưu trên máy này. Bài chính được tính khi đạt quiz (lib/quiz.ts recordPass); Đọc thêm và Thuật ngữ thì người đọc tự đánh dấu. */
export const MAX_LEARNED = 300;
const KEY = "learned";
const EVENT = "learned";
const EMPTY: string[] = [];
const HREF = /^\/blog\/[a-z0-9-]+(\/[a-z0-9-]+)?$/;

/** localStorage là dữ liệu cũ hoặc bị sửa tay: chỉ nhận đường dẫn bài blog, bỏ trùng, tối đa 300. */
export function parseLearned(raw: string | null): string[] {
  try {
    const list: unknown = JSON.parse(raw ?? "");
    if (!Array.isArray(list)) return EMPTY;
    const valid = list.filter((x): x is string => typeof x === "string" && x.length <= 200 && HREF.test(x));
    return [...new Set(valid)].slice(0, MAX_LEARNED);
  } catch {
    return EMPTY;
  }
}

export function toggleLearned(list: string[], href: string): string[] {
  if (list.includes(href)) return list.filter((x) => x !== href);
  return HREF.test(href) && list.length < MAX_LEARNED ? [...list, href] : list;
}

let raw: string | null | undefined;
let cached = EMPTY;
function snapshot(): string[] {
  const r = localStorage.getItem(KEY);
  if (r !== raw) { raw = r; cached = parseLearned(r); }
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

/** Đổi dấu của một bài. Đọc lại bộ nhớ ngay lúc ghi: hai lần bấm sát nhau hoặc hai tab không ghi đè nhau. */
export function markLearned(href: string) {
  localStorage.setItem(KEY, JSON.stringify(toggleLearned(snapshot(), href)));
  window.dispatchEvent(new Event(EVENT));
}

/** Tính một bài là đã học (đạt quiz của bài). Đã có dấu thì giữ nguyên. */
export function addLearned(href: string) {
  if (!snapshot().includes(href)) markLearned(href);
}

export function useLearned(): string[] {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}
