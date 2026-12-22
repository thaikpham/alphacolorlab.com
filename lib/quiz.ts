"use client";

import { useSyncExternalStore } from "react";
import { checkId } from "./checks.ts";
import { addLearned } from "./learned.ts";

/** Quiz của giáo trình Blog: bài đã đạt và câu cần ôn, chỉ lưu trên máy này. Câu hỏi ở data/quizzes.json, đọc qua lib/quizzes.ts trên server hoặc /quizzes.json trong trình duyệt. */
export type Question = {
  q: string;
  options: readonly string[];
  /** Vị trí đáp án đúng trong options. */
  answer: number;
  /** Giải thích, hiện sau khi trả lời. */
  why: string;
  /** Id đề mục trong bài để đọc lại; bài nhiều bản có một id cho mỗi bản. Ghi chú không có. */
  anchors?: readonly string[];
};
/** Nội dung của /quizzes.json: khóa là đường dẫn bài. */
export type QuizBook = Record<string, { title: string; questions: Question[] }>;

/** Câu trả lời sai lặp lại sau 1, rồi 3, rồi 7 ngày; đúng cả ba lần thì thôi. */
export const REVIEW_DAYS = [1, 3, 7] as const;
/** Bài kiểm cuối chặng: tối đa 10 câu, đạt từ 80%. */
export const TEST_SIZE = 10;
const TEST_PASS = 0.8;
const MAX_PASSED = 300;
const MAX_REVIEW = 500;

export type Review = Record<string, { stage: number; due: number }>;
export type QuizState = { passed: string[]; review: Review };

const KEY = "quiz";
const EVENT = "quiz";
const EMPTY: QuizState = { passed: [], review: {} };
const HREF = /^\/blog\/[a-z0-9-]+(\/[a-z0-9-]+)?$/;
const ID = /^[a-z0-9-]{1,100}#[a-z0-9]{1,7}$/;

/** Mã của một câu: `<slug bài>#<mã câu>`. Sửa câu hỏi thì thành câu mới. */
export const questionId = (href: string, q: string) => checkId(href.slice(href.lastIndexOf("/") + 1), q);

/** Số ngày theo lịch của máy: câu sai tối nay tới hạn từ sáng mai. */
export function dayOf(d: Date): number {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
}

/** localStorage là dữ liệu cũ hoặc bị sửa tay: chỉ nhận đường dẫn bài, mã câu và số hợp lệ. */
export function parseQuiz(raw: string | null): QuizState {
  try {
    const v: unknown = JSON.parse(raw ?? "");
    if (!v || typeof v !== "object") return EMPTY;
    const { passed, review } = v as Record<string, unknown>;
    const hrefs = Array.isArray(passed) ? passed.filter((x): x is string => typeof x === "string" && x.length <= 200 && HREF.test(x)) : [];
    const items = review && typeof review === "object" && !Array.isArray(review) ? Object.entries(review) : [];
    const valid = items.flatMap(([id, r]) => {
      const { stage, due } = (r ?? {}) as { stage?: unknown; due?: unknown };
      return ID.test(id) && Number.isInteger(stage) && (stage as number) >= 0 && (stage as number) < REVIEW_DAYS.length && Number.isInteger(due)
        ? [[id, { stage: stage as number, due: due as number }] as const]
        : [];
    });
    return { passed: [...new Set(hrefs)].slice(0, MAX_PASSED), review: Object.fromEntries(valid.slice(0, MAX_REVIEW)) };
  } catch {
    return EMPTY;
  }
}

/** Ghi một câu trả lời. Sai: ôn lại từ đầu, ngày mai. Đúng khi tới hạn: sang mốc sau, hết mốc thì bỏ. Đúng khi chưa tới hạn: giữ nguyên. */
export function answered(s: QuizState, id: string, right: boolean, today: number): QuizState {
  if (!ID.test(id)) return s;
  if (!right) {
    if (!(id in s.review) && Object.keys(s.review).length >= MAX_REVIEW) return s;
    return { ...s, review: { ...s.review, [id]: { stage: 0, due: today + REVIEW_DAYS[0] } } };
  }
  const item = s.review[id];
  if (!item || item.due > today) return s;
  const { [id]: _, ...rest } = s.review;
  const stage = item.stage + 1;
  return { ...s, review: stage < REVIEW_DAYS.length ? { ...rest, [id]: { stage, due: today + REVIEW_DAYS[stage] } } : rest };
}

export function dueIds(s: QuizState, today: number): string[] {
  return Object.keys(s.review).filter((id) => s.review[id].due <= today).sort((a, b) => s.review[a].due - s.review[b].due);
}

export const testPassed = (right: number, total: number) => total > 0 && right >= Math.ceil(total * TEST_PASS);

export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export type Asked = { id: string; href: string; title: string; question: Question };

/** Mọi câu của các bài, kèm mã và bài chứa câu. */
export function askedOf(book: QuizBook, hrefs: readonly string[]): Asked[] {
  return hrefs.flatMap((href) => (book[href]?.questions ?? []).map((question) => ({ id: questionId(href, question.q), href, title: book[href].title, question })));
}

/** Đề cuối chặng: xáo bài, lấy lần lượt mỗi bài một câu cho tới đủ số câu, rồi xáo lại. */
export function pickTest(book: QuizBook, hrefs: readonly string[], size = TEST_SIZE, random: () => number = Math.random): Asked[] {
  const piles = shuffle(hrefs, random).map((h) => shuffle(askedOf(book, [h]), random));
  const out: Asked[] = [];
  for (let round = 0; out.length < size && piles.some((p) => p.length > round); round++) {
    for (const p of piles) if (p[round] && out.length < size) out.push(p[round]);
  }
  return shuffle(out, random);
}

let raw: string | null | undefined;
let cached = EMPTY;
function snapshot(): QuizState {
  const r = localStorage.getItem(KEY);
  if (r !== raw) { raw = r; cached = parseQuiz(r); }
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

/** Trạng thái ngay lúc này, ngoài vòng render. */
export const readQuiz = snapshot;

/** Đọc lại bộ nhớ ngay lúc ghi: hai tab không ghi đè nhau. */
export function saveQuiz(change: (s: QuizState) => QuizState) {
  localStorage.setItem(KEY, JSON.stringify(change(snapshot())));
  window.dispatchEvent(new Event(EVENT));
}

export const recordAnswer = (id: string, right: boolean) => saveQuiz((s) => answered(s, id, right, dayOf(new Date())));

/** Đạt quiz của một bài (hoặc bài kiểm của một chặng). Bài thì được tính là đã học. */
export function recordPass(href: string, lesson = true) {
  saveQuiz((s) => (s.passed.includes(href) || !HREF.test(href) ? s : { ...s, passed: [...s.passed, href].slice(-MAX_PASSED) }));
  if (lesson) addLearned(href);
}

export function useQuiz(): QuizState {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** Số câu tới hạn ôn hôm nay. Đọc ngày ở đây, không đọc trong render: trang dựng sẵn trên server không được phụ thuộc giờ. */
export function useDueCount(): number {
  return useSyncExternalStore(subscribe, () => dueIds(snapshot(), dayOf(new Date())).length, () => 0);
}

let book: Promise<QuizBook> | undefined;
/** Câu hỏi của mọi bài, tải một lần khi cần (ôn tập, bài kiểm chặng). Lỗi mạng thì lần gọi sau tải lại. */
export function loadQuizzes(): Promise<QuizBook> {
  book ??= fetch("/quizzes.json").then((r) => {
    if (!r.ok) throw new Error(String(r.status));
    return r.json() as Promise<QuizBook>;
  });
  book.catch(() => { book = undefined; });
  return book;
}
