"use client";

import Link from "next/link";
import { blog } from "@/app/content";
import { markLearned, useLearned } from "@/lib/learned";
import { useQuiz } from "@/lib/quiz";
import { ChevronIcon } from "./ChevronIcon";
import { InfoTip } from "./InfoTip";

const C = blog.course;

/** Vòng tròn đã học: số thứ tự (hoặc trống) khi chưa học, dấu kiểm xanh khi đã học. Đặt trong một nút có class `group`. */
export function LearnedCircle({ on, n }: { on: boolean; n?: number }) {
  return (
    <span
      className={`grid size-7 flex-shrink-0 place-items-center rounded-full text-footnote font-semibold tabular-nums transition-colors duration-micro ease-ios ${
        on ? "bg-success-fill text-success" : "bg-fill text-secondary group-hover:bg-fill-strong"
      }`}
    >
      {on ? (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        n
      )}
    </span>
  );
}

/** Các mục của một chặng: một thẻ, mỗi hàng dẫn tới bài.
 * numbered (bài học chính): đánh số, có hàng chấm tiến độ ở trên, dấu đã học chỉ đến từ quiz của bài (bài đánh dấu từ trước khi có quiz thì nhắc làm quiz).
 * Không đánh số (Đọc thêm, Thuật ngữ): vòng tròn là nút tự đánh dấu. */
export function PathSteps({ steps, numbered = true }: { steps: { href: string; title: string; reason?: string }[]; numbered?: boolean }) {
  const learned = useLearned();
  const { passed } = useQuiz();
  const done = steps.filter((s) => learned.includes(s.href)).length;
  return (
    <div>
      {numbered && (
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 px-4">
          <span className="flex gap-1.5" aria-hidden="true">
            {steps.map((s) => (
              <span key={s.href} className={`size-2 rounded-full transition-colors duration-micro ease-ios ${learned.includes(s.href) ? "bg-accent" : "bg-separator"}`} />
            ))}
          </span>
          <p className="text-footnote text-secondary tabular-nums" aria-live="polite">{C.progress(done, steps.length)}</p>
          <InfoTip entry={C.tip} />
        </div>
      )}
      <ol className="divide-y divide-separator overflow-hidden rounded-card bg-card shadow-card">
        {steps.map((s, i) => {
          const on = learned.includes(s.href);
          const unconfirmed = numbered && on && !passed.includes(s.href);
          return (
            <li key={s.href} className="flex items-center">
              {!numbered && (
                <button
                  type="button"
                  aria-pressed={on}
                  aria-label={C.mark(s.title)}
                  onClick={() => markLearned(s.href)}
                  className="group grid min-h-11 w-14 flex-shrink-0 place-items-center self-stretch"
                >
                  <LearnedCircle on={on} />
                </button>
              )}
              <Link
                href={unconfirmed ? `${s.href}#quiz` : s.href}
                className={`group flex min-w-0 flex-1 items-center gap-3 py-3 pr-4 transition-colors duration-micro ease-ios hover:text-accent-text ${numbered ? "pl-3.5" : ""}`}
              >
                {numbered && (
                  <>
                    <LearnedCircle on={on} n={i + 1} />
                    {on && <span className="sr-only">{C.learned}</span>}
                  </>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-subhead font-semibold text-pretty">{s.title}</span>
                  {s.reason && <span className="mt-1 block text-footnote text-secondary text-pretty">{s.reason}</span>}
                  {unconfirmed && <span className="mt-1 block text-footnote font-semibold text-accent-text">{C.confirm}</span>}
                </span>
                <span className="flex-shrink-0 text-tertiary">
                  <ChevronIcon />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
