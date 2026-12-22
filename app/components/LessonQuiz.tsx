"use client";

import { useEffect, useId, useState } from "react";
import { blog } from "@/app/content";
import { questionId, recordAnswer, recordPass, useQuiz, type Question } from "@/lib/quiz";
import { track } from "@/lib/stats";
import { Button } from "./Button";
import { InfoTip } from "./InfoTip";
import { LearnedCircle } from "./PathSteps";
import { QuizQuestion, type Verdict } from "./QuizQuestion";

const Q = blog.quiz;

/** Quiz cuối một bài chính (id `quiz`): trả lời hết rồi chấm, câu sai thì đọc lại và sửa tới khi đúng hết. Đúng hết thì bài được tính là đã học; câu từng sai vào danh sách ôn tập. */
export function LessonQuiz({ href, questions }: { href: string; questions: Question[] }) {
  const id = useId();
  const passed = useQuiz().passed.includes(href);
  const [picks, setPicks] = useState<Record<number, string>>({});
  const [verdicts, setVerdicts] = useState<Record<number, Verdict>>({});
  // Đã đạt từ trước: gập lại thành một hàng, bấm Làm lại mới mở. Vừa đạt ở lần này thì giữ các lời giải thích trên màn.
  const [open, setOpen] = useState(false);
  const rights = questions.filter((_, i) => verdicts[i] === "right").length;
  const graded = Object.keys(verdicts).length > 0;
  const finished = rights === questions.length;
  const folded = passed && !open && !graded;

  useEffect(() => track({ e: "open", h: href }), [href]);

  const grade = () => {
    const next: Record<number, Verdict> = {};
    questions.forEach((q, i) => {
      if (verdicts[i] === "right") { next[i] = "right"; return; }
      const right = picks[i] === q.options[q.answer];
      next[i] = right ? "right" : "wrong";
      recordAnswer(questionId(href, q.q), right);
      if (!right) track({ e: "miss", h: href, q: i });
    });
    setVerdicts(next);
    if (questions.every((_, i) => next[i] === "right")) {
      recordPass(href);
      track({ e: "pass", h: href });
    }
  };

  return (
    <section id="quiz" className="mb-12 scroll-mt-20">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{Q.title}</h2>
        <InfoTip entry={Q.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        {folded ? (
          <div className="flex min-h-11 items-center gap-3 px-4 py-3">
            <LearnedCircle on />
            <p className="min-w-0 flex-1 text-subhead font-semibold text-label">{Q.passed}</p>
            <Button onClick={() => setOpen(true)}>{Q.redo}</Button>
          </div>
        ) : (
          <>
            {questions.map((q, i) => (
              <QuizQuestion
                key={q.q}
                question={q}
                name={`${id}-${i}`}
                n={i + 1}
                picked={picks[i]}
                verdict={verdicts[i]}
                locked={verdicts[i] === "right"}
                onPick={(o) => {
                  setPicks((p) => ({ ...p, [i]: o }));
                  setVerdicts(({ [i]: _, ...rest }) => rest);
                }}
              />
            ))}
            <div className="flex flex-wrap items-center gap-3 px-4 py-4">
              {finished ? (
                <LearnedCircle on />
              ) : (
                <Button variant="primary" disabled={questions.some((_, i) => !picks[i] || verdicts[i] === "wrong")} onClick={grade}>{Q.grade}</Button>
              )}
              <p className="min-w-0 flex-1 text-subhead text-label" aria-live="polite">
                {finished ? <span className="font-semibold">{Q.passed}</span> : graded && Q.score(rights, questions.length)}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
