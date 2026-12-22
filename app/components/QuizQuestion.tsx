"use client";

import type { ReactNode } from "react";
import { blog } from "@/app/content";
import type { Question } from "@/lib/quiz";

const Q = blog.quiz;

export type Verdict = "right" | "wrong" | undefined;

/** Mở đúng phần của bài: bài nhiều bản có một đề mục cho mỗi bản, chỉ cuộn tới đề mục đang hiện. */
function toSection(anchors: readonly string[]) {
  const el = anchors.map((id) => document.getElementById(id)).find((x) => x?.offsetParent);
  if (!el) return false;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  return true;
}

/** Một câu trắc nghiệm trong thẻ quiz (`divide-y`): đề, các đáp án, rồi kết quả sau khi chấm. Đáp án là radio thật, cả hàng là vùng bấm.
 * reveal: câu sai thì nêu luôn đáp án đúng (ôn tập, bài kiểm); không thì chỉ dẫn về phần cần đọc lại. */
export function QuizQuestion({ question, name, n, options = question.options, picked, verdict, locked, reveal, source, onPick }: {
  question: Question;
  name: string;
  n?: number;
  /** Thứ tự hiện các đáp án (đã xáo). */
  options?: readonly string[];
  picked?: string;
  verdict: Verdict;
  locked: boolean;
  reveal?: boolean;
  /** Liên kết tới bài chứa câu này, khi câu hỏi nằm ngoài bài. */
  source?: ReactNode;
  onPick: (option: string) => void;
}) {
  const right = question.options[question.answer];
  return (
    <fieldset className="min-w-0 px-4 py-4" disabled={locked}>
      <legend className="float-left mb-2 w-full text-callout font-semibold text-label text-pretty">{n ? `${n}. ${question.q}` : question.q}</legend>
      <div className="clear-both -mx-2">
        {options.map((o) => {
          const on = picked === o;
          const mark: Verdict = on ? verdict : reveal && verdict === "wrong" && o === right ? "right" : undefined;
          return (
            <label
              key={o}
              className={`flex min-h-11 items-start gap-3 rounded-control px-2 py-2.5 transition-colors duration-micro ease-ios has-focus-visible:ring-2 has-focus-visible:ring-inset has-focus-visible:ring-accent ${
                mark === "right" ? "bg-success-fill" : mark === "wrong" ? "bg-danger-fill" : locked ? "" : "cursor-pointer hover:bg-fill"
              }`}
            >
              <input type="radio" name={name} checked={on} onChange={() => onPick(o)} className="mt-0.5 size-5 flex-shrink-0 accent-accent" />
              <span className="min-w-0 flex-1 text-callout text-label text-pretty">{o}</span>
            </label>
          );
        })}
      </div>
      <div aria-live="polite">
        {verdict && (
          <p className="mt-2 text-subhead text-label text-pretty">
            <span className={`font-semibold ${verdict === "right" ? "text-success" : "text-danger"}`}>{verdict === "right" ? Q.right : Q.wrong}</span>
            {(verdict === "right" || reveal) && ` ${question.why}`}
          </p>
        )}
        {verdict === "wrong" && !source && question.anchors && (
          <a
            href={`#${question.anchors[0]}`}
            onClick={(e) => { if (toSection(question.anchors!)) e.preventDefault(); }}
            className="inline-flex min-h-11 items-center text-subhead font-semibold text-accent-text underline-offset-2 hover:underline"
          >
            {Q.reread}
          </a>
        )}
        {verdict && source}
      </div>
    </fieldset>
  );
}
