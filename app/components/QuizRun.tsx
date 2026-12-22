"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { blog } from "@/app/content";
import { recordAnswer, shuffle, type Asked } from "@/lib/quiz";
import { Button } from "./Button";
import { QuizQuestion } from "./QuizQuestion";

const Q = blog.quiz;

/** Trả lời lần lượt từng câu (ôn tập, bài kiểm cuối chặng), đáp án được xáo. Mỗi câu trả lời một lần, rồi hiện đáp án và lời giải thích. Hết câu thì gọi onDone. Đặt trong một thẻ. */
export function QuizRun({ items, onDone }: { items: Asked[]; onDone: (right: number) => void }) {
  const id = useId();
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string>();
  const [checked, setChecked] = useState(false);
  const [rights, setRights] = useState(0);
  const orders = useMemo(() => items.map((it) => shuffle(it.question.options)), [items]);
  const box = useRef<HTMLDivElement>(null);

  // Sang câu mới: đưa con trỏ đọc màn hình về đầu câu (không cướp focus ở câu đầu)
  useEffect(() => {
    if (at > 0) box.current?.focus();
  }, [at]);

  const { question, id: qid, href, title } = items[at];
  const right = picked === question.options[question.answer];
  const last = at === items.length - 1;

  const step = () => {
    if (!checked) {
      recordAnswer(qid, right);
      if (right) setRights(rights + 1);
      setChecked(true);
    } else if (last) onDone(rights);
    else {
      setAt(at + 1);
      setPicked(undefined);
      setChecked(false);
    }
  };

  return (
    <div ref={box} tabIndex={-1} className="outline-none divide-y divide-separator">
      <p className="px-4 py-3 text-footnote text-secondary tabular-nums">{Q.at(at + 1, items.length)}</p>
      <QuizQuestion
        key={qid}
        question={question}
        name={`${id}-${at}`}
        options={orders[at]}
        picked={picked}
        verdict={checked ? (right ? "right" : "wrong") : undefined}
        locked={checked}
        reveal
        source={
          <Link href={href} className="inline-flex min-h-11 items-center text-subhead font-semibold text-accent-text underline-offset-2 hover:underline">
            {Q.source(title)}
          </Link>
        }
        onPick={setPicked}
      />
      <div className="px-4 py-4">
        <Button variant="primary" disabled={!picked} onClick={step}>{!checked ? Q.answer : last ? Q.finish : Q.next}</Button>
      </div>
    </div>
  );
}
