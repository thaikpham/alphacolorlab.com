"use client";

import Link from "next/link";
import { blog } from "@/app/content";
import { markLearned, useLearned } from "@/lib/learned";
import { ChevronIcon } from "./ChevronIcon";
import { InfoTip } from "./InfoTip";

const T = blog.path;

/** Các bước của một lộ trình học: hàng chấm tiến độ, rồi một thẻ gồm nút đánh dấu đã học và liên kết tới bài. */
export function PathSteps({ steps }: { steps: { href: string; title: string; reason: string }[] }) {
  const learned = useLearned();
  const done = steps.filter((s) => learned.includes(s.href)).length;
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 px-4">
        <span className="flex gap-1.5" aria-hidden="true">
          {steps.map((s) => (
            <span key={s.href} className={`size-2 rounded-full transition-colors duration-micro ease-ios ${learned.includes(s.href) ? "bg-accent" : "bg-separator"}`} />
          ))}
        </span>
        <p className="text-footnote text-secondary tabular-nums" aria-live="polite">{T.progress(done, steps.length)}</p>
        <InfoTip entry={T.tip} />
      </div>
      <ol className="divide-y divide-separator overflow-hidden rounded-card bg-card shadow-card">
        {steps.map((s, i) => {
          const on = learned.includes(s.href);
          return (
            <li key={s.href} className="flex items-center">
              <button
                type="button"
                aria-pressed={on}
                aria-label={T.mark(s.title)}
                onClick={() => markLearned(s.href)}
                className="group grid min-h-11 w-14 flex-shrink-0 place-items-center self-stretch"
              >
                <span
                  className={`grid size-7 place-items-center rounded-full text-footnote font-semibold tabular-nums transition-colors duration-micro ease-ios ${
                    on ? "bg-success-fill text-success" : "bg-fill text-secondary group-hover:bg-fill-strong"
                  }`}
                >
                  {on ? (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
              </button>
              <Link href={s.href} className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-4 transition-colors duration-micro ease-ios hover:text-accent-text">
                <span className="min-w-0 flex-1">
                  <span className="block text-subhead font-semibold text-pretty">{s.title}</span>
                  <span className="mt-1 block text-footnote text-secondary text-pretty">{s.reason}</span>
                </span>
                <span className="flex-shrink-0 text-tertiary">
                  <ChevronIcon />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
