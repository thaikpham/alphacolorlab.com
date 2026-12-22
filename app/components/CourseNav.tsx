"use client";

import { blog } from "@/app/content";
import type { Place } from "@/lib/blog";
import { markLearned, useLearned } from "@/lib/learned";
import { useQuiz } from "@/lib/quiz";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { LearnedCircle } from "./PathSteps";

const C = blog.course;

const row = "group flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left";
const active = "transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong";

/** Thẻ "Giáo trình" sau quiz của một bài hay ghi chú: đã học chưa, bài tiếp theo, chặng chứa bài.
 * Bài chính (place.n): dấu đã học đến từ quiz, hàng đầu dẫn lên quiz khi chưa đạt. Đọc thêm và Thuật ngữ: người đọc tự đánh dấu. */
export function CourseNav({ href, place }: { href: string; place: Place }) {
  const on = useLearned().includes(href);
  const passed = useQuiz().passed.includes(href);
  return (
    <section className="mb-12">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{C.label}</h2>
        <InfoTip entry={C.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        {!place.n ? (
          <button type="button" aria-pressed={on} onClick={() => markLearned(href)} className={`${row} ${active}`}>
            <LearnedCircle on={on} />
            <span className="flex-1 text-subhead font-semibold text-label">{on ? C.learned : C.markShort}</span>
          </button>
        ) : passed ? (
          <p className={row}>
            <LearnedCircle on />
            <span className="flex-1 text-subhead font-semibold text-label">{C.learned}</span>
          </p>
        ) : (
          <a href="#quiz" className={`${row} ${active}`}>
            <LearnedCircle on={on} />
            <span className="flex-1 text-subhead font-semibold text-label">{on ? C.confirm : C.takeQuiz}</span>
          </a>
        )}
        {place.next && <LinkRow href={place.next.href} title={place.next.title} detail={C.nextLesson} />}
        <LinkRow href={place.chapter.href} title={C.chapter(place.chapter.n, place.chapter.title)} detail={place.n ? C.lessonOf(place.n, place.total) : C.extra} />
      </div>
    </section>
  );
}
