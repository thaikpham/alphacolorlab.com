import { entryHref, type Knowledge } from "@/lib/wiki";
import { wiki } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { Markdown } from "@/app/components/Markdown";
import type { Place } from "@/lib/blog";
import { OnYourCamera } from "@/app/components/OnYourCamera";
import { applyOf } from "@/lib/apply";
import { PhotoSim } from "@/app/components/PhotoSim";
import { SIMS } from "@/lib/sim";
import { LessonQuiz } from "@/app/components/LessonQuiz";
import { quizOf } from "@/lib/quizzes";
import { CourseNav } from "@/app/components/CourseNav";
import { ShareSection } from "@/app/components/ShareBar";
import { JsonLdScript } from "@/app/components/JsonLdScript";
import { breadcrumbLd } from "@/lib/jsonld";

/** Trang một ghi chú kiến thức; dùng chung cho /blog/kien-thuc và ghi chú sản phẩm ở /wiki/san-pham. */
/** course: ghi chú nằm trong giáo trình Blog thì hiện quiz (bài chính) và thẻ "Giáo trình" (đã học, bài tiếp) trước thanh chia sẻ. */
export function NotePage({ note, back, course }: { note: Knowledge; back: { href: string; label: string }; course?: { href: string; place?: Place } }) {
  const apply = course && applyOf(course.href);
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href={back.href}>{back.label}</BackLink>
        <h1 className="text-title font-normal mb-3">{note.title}</h1>

        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
              {note.section}
            </span>
            <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
              {wiki.levels[note.level as keyof typeof wiki.levels] || note.level}
            </span>
          </div>
        </div>

        <div className="mb-8">
          <Markdown body={(note as any).body || ""} />
        </div>

        {course?.place && (
          <div className="mb-12 max-w-article">
            {apply && <OnYourCamera apply={apply} />}
            {SIMS[course.href] && <PhotoSim kind={SIMS[course.href]} />}
            {course.place.n && <LessonQuiz href={course.href} questions={quizOf(course.href)} />}
            <CourseNav href={course.href} place={course.place} />
          </div>
        )}
        <JsonLdScript schema={course ? breadcrumbLd([back.label, back.href], [note.title, entryHref(note.slug)]) : breadcrumbLd([wiki.list.title, "/wiki"], [back.label, back.href], [note.title, entryHref(note.slug)])} />
        <ShareSection title={note.title} />
      </div>
    </div>
  );

}
