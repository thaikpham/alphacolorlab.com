"use client";

import { useState } from "react";
import { blog } from "@/app/content";
import { loadQuizzes, pickTest, recordPass, testPassed, useQuiz, type Asked } from "@/lib/quiz";
import { Button } from "./Button";
import { InfoTip } from "./InfoTip";
import { LearnedCircle } from "./PathSteps";
import { QuizRun } from "./QuizRun";

const Q = blog.quiz;

/** Bài kiểm cuối chặng: tối đa 10 câu lấy đều từ các bài chính, đạt từ 80%. Câu hỏi chỉ tải khi bấm làm bài; câu sai vào danh sách ôn tập. */
export function ChapterTest({ href, lessons }: { href: string; lessons: string[] }) {
  const passed = useQuiz().passed.includes(href);
  const [items, setItems] = useState<Asked[]>();
  const [score, setScore] = useState<number>();
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  const start = async () => {
    setState("loading");
    try {
      const book = await loadQuizzes();
      setItems(pickTest(book, lessons));
      setScore(undefined);
      setState("idle");
    } catch {
      setState("failed");
    }
  };

  const total = items?.length ?? 0;
  const label = state === "failed" ? Q.loadFailed
    : score !== undefined ? (testPassed(score, total) ? Q.testPassed(score, total) : Q.testFailed(score, total))
    : passed ? Q.testDone : Q.testReady;

  return (
    <section>
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{Q.testTitle}</h2>
        <InfoTip entry={Q.testTip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card">
        {items && score === undefined ? (
          <QuizRun
            items={items}
            onDone={(right) => {
              setScore(right);
              if (testPassed(right, items.length)) recordPass(href, false);
            }}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-3 px-4 py-4">
            {passed && <LearnedCircle on />}
            <p className="min-w-0 flex-1 basis-48 text-callout text-label text-pretty" aria-live="polite">{label}</p>
            <Button variant={passed ? "secondary" : "primary"} disabled={state === "loading"} onClick={start}>{passed || score !== undefined ? Q.redo : Q.testStart}</Button>
          </div>
        )}
      </div>
    </section>
  );
}
