"use client";

import { blog } from "@/app/content";
import type { Place } from "@/lib/blog";
import { markLearned, useLearned } from "@/lib/learned";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { LearnedCircle } from "./PathSteps";

const C = blog.course;

/** Thẻ "Giáo trình" ngay sau thân một bài hay ghi chú của giáo trình: đánh dấu đã học, bài tiếp theo, chặng chứa bài. */
export function CourseNav({ href, place }: { href: string; place: Place }) {
  const on = useLearned().includes(href);
  return (
    <section className="mb-12">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{C.label}</h2>
        <InfoTip entry={C.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        <button
          type="button"
          aria-pressed={on}
          onClick={() => markLearned(href)}
          className="group flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong"
        >
          <LearnedCircle on={on} />
          <span className="flex-1 text-subhead font-semibold text-label">{on ? C.learned : C.markShort}</span>
        </button>
        {place.next && <LinkRow href={place.next.href} title={place.next.title} detail={C.nextLesson} />}
        <LinkRow href={place.chapter.href} title={C.chapter(place.chapter.n, place.chapter.title)} detail={place.n ? C.lessonOf(place.n, place.total) : C.extra} />
      </div>
    </section>
  );
}
