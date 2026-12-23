"use client";

import { useSyncExternalStore } from "react";
import { isAdvice, type Advice } from "./advice.ts";
import { parseDraft, parseRequest, type AdvisorRequest, type Answers, type Owned } from "./questions.ts";

/** Kết quả tư vấn gần nhất, chỉ lưu trên máy này. request: câu trả lời và đồ đang có lúc hỏi, để đổi thử một câu và tạo link. */
export type Saved = { advice: Advice; request: AdvisorRequest };
const KEY = "combo-advice";
const EVENT = "combo-advice";

/** localStorage có thể là bản cũ hoặc bị sửa tay: sai dạng thì coi như chưa có. */
export function parseSaved(raw: string | null): Saved | null {
  try {
    const x = JSON.parse(raw ?? "") as Saved | null;
    const request = parseRequest(x?.request);
    return request && isAdvice(x?.advice) ? { advice: x.advice, request } : null;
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

/** Phần đang hỏi dở, chỉ trong tab này: mở trang một máy rồi quay lại thì hỏi tiếp. editing: đang đổi thử một câu từ kết quả. */
export type Draft = { answers: Answers; gear: Owned | null; step: number; editing: boolean };
const DRAFT = "combo-draft";

export function saveDraft(d: Draft | null) {
  if (d) sessionStorage.setItem(DRAFT, JSON.stringify(d));
  else sessionStorage.removeItem(DRAFT);
}

export function readDraft(): Draft | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null") as Partial<Draft> | null, kept = parseDraft(x);
    return kept && { ...kept, step: Number.isInteger(x!.step) && x!.step! >= 0 ? x!.step! : 0, editing: x!.editing === true };
  } catch {
    return null;
  }
}
