"use client";

import Link from "next/link";
import { blog } from "@/app/content";
import { useLearned } from "@/lib/learned";
import { ChevronIcon } from "./ChevronIcon";
import { LearnedCircle } from "./PathSteps";

const C = blog.course;

/** Ô "Cần biết trước" ở đầu bài: các bài và ghi chú trong meta.prerequisites, có dấu kiểm khi đã học. */
export function Prerequisites({ items }: { items: { href: string; title: string }[] }) {
  const learned = useLearned();
  return (
    <section className="mb-8">
      <h2 className="mb-2 px-4 text-footnote font-semibold text-secondary">{C.needs}</h2>
      <ul className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        {items.map((l) => {
          const on = learned.includes(l.href);
          return (
            <li key={l.href}>
              <Link href={l.href} className="group flex min-h-11 items-center gap-3 px-4 py-2 transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong">
                <LearnedCircle on={on} />
                <span className="min-w-0 flex-1 text-subhead font-semibold text-label text-pretty">{l.title}</span>
                {on && <span className="sr-only">{C.learned}</span>}
                <span className="flex-shrink-0 text-tertiary">
                  <ChevronIcon />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
