"use client";

import { useSyncExternalStore } from "react";
import { isAdvice, type Advice } from "./advice.ts";

/** Kết quả tư vấn gần nhất, chỉ lưu trên máy này. owned: máy đang có lúc hỏi, để ghi "máy đang có" ở kết quả. */
export type Saved = { advice: Advice; owned: string[] };
const KEY = "combo-advice";
const EVENT = "combo-advice";

/** localStorage có thể là bản cũ hoặc bị sửa tay: sai dạng thì coi như chưa có. */
export function parseSaved(raw: string | null): Saved | null {
  try {
    const x = JSON.parse(raw ?? "") as Saved | null;
    if (!isAdvice(x?.advice) || !Array.isArray(x.owned)) return null;
    return { advice: x.advice, owned: x.owned.filter((s) => typeof s === "string") };
  } catch {
    return null;
  }
}

let raw: string | null | undefined;
let cached: Saved | null = null;
function snapshot(): Saved | null {
  const r = localStorage.getItem(KEY);
  if (r !== raw) { raw = r; cached = parseSaved(r); }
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

export function saveAdvice(saved: Saved | null) {
  if (saved) localStorage.setItem(KEY, JSON.stringify(saved));
  else localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVENT));
}

export function useSavedAdvice(): Saved | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}
