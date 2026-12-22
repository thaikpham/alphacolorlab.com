"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { blog } from "@/app/content";
import { askedOf, dayOf, dueIds, loadQuizzes, readQuiz, saveQuiz, useQuiz, type Asked } from "@/lib/quiz";
import { buttonClass, Button } from "./Button";
import { QuizRun } from "./QuizRun";

const Q = blog.quiz;

/** Trang ôn tập: các câu tới hạn hôm nay, lấy một lần khi mở trang. Câu đã bị sửa hoặc bỏ khỏi giáo trình thì xóa khỏi danh sách ôn. */
export function ReviewQuiz() {
  const quiz = useQuiz();
  const [items, setItems] = useState<Asked[]>();
  const [score, setScore] = useState<number>();
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let live = true;
    loadQuizzes().then((book) => {
      if (!live) return;
      const all = new Map(askedOf(book, Object.keys(book)).map((a) => [a.id, a]));
      saveQuiz((s) => ({ ...s, review: Object.fromEntries(Object.entries(s.review).filter(([id]) => all.has(id))) }));
      setItems(dueIds(readQuiz(), dayOf(new Date())).flatMap((id) => all.get(id) ?? []));
      setFailed(false);
    }, () => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [tries]);

  const days = Object.values(quiz.review).map((r) => r.due - dayOf(new Date())).filter((d) => d > 0);
  return (
    <div className="overflow-hidden rounded-card bg-card shadow-card" aria-busy={!items && !failed}>
      {items?.length && score === undefined ? (
        <QuizRun items={items} onDone={setScore} />
      ) : (
        <div className="flex flex-wrap items-center gap-3 px-4 py-4">
          <p className="min-w-0 flex-1 basis-48 text-callout text-label text-pretty" aria-live="polite">
            {failed ? Q.loadFailed : !items ? Q.loading : `${score !== undefined ? Q.reviewDone(score, items.length) : Q.reviewNone}${days.length ? ` ${Q.reviewNext(Math.min(...days))}` : ""}`}
          </p>
          {failed ? <Button onClick={() => setTries(tries + 1)}>{Q.retry}</Button> : items && <Link href="/blog" className={buttonClass("secondary")}>{Q.toCourse}</Link>}
        </div>
      )}
    </div>
  );
}
