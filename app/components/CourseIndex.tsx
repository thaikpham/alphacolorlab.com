"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { blog } from "@/app/content";
import type { Chapter, Lesson } from "@/lib/blog";
import { useIndexView } from "@/lib/indexView";
import { useLearned } from "@/lib/learned";
import { ChevronIcon } from "./ChevronIcon";
import { IndexRow } from "./IndexRow";
import { InfoTip } from "./InfoTip";

const C = blog.course;

/** Index của /blog: giáo trình 8 chặng. Đầu trang là tiến độ chung và nút "Học tiếp" (bài chính đầu tiên chưa học),
 * rồi từng chặng với các bài học chính theo thứ tự. Lưới: thẻ; Danh sách (cột trái): dòng. Đọc thêm và Thuật ngữ nằm ở trang chặng. */
export function CourseIndex({ chapters }: { chapters: Chapter[] }) {
  const grid = useIndexView("blog") === "grid";
  const learned = useLearned();
  const pathname = usePathname();
  return (
    <div className={grid ? "space-y-10" : "space-y-6"}>
      <Resume chapters={chapters} learned={learned} grid={grid} />
      {chapters.map((c, ci) => {
        const done = c.lessons.filter((l) => learned.includes(l.href)).length;
        return (
          <section key={c.slug} aria-labelledby={`chapter-${c.slug}`}>
            <Link
              href={c.href}
              className={`group flex items-center gap-3 ${grid ? "mb-4 min-h-11" : "mb-2 min-h-11 px-4"}`}
            >
              <h2
                id={`chapter-${c.slug}`}
                className={`min-w-0 flex-1 text-pretty transition-colors duration-micro ease-ios group-hover:text-accent-text ${grid ? "text-title3 font-semibold text-label" : "text-footnote text-secondary"}`}
              >
                {C.chapter(c.n, c.title)}
              </h2>
              <span className="text-footnote text-secondary tabular-nums">{C.chapterProgress(done, c.lessons.length)}</span>
              <span className="text-tertiary">
                <ChevronIcon />
              </span>
            </Link>
            {grid ? (
              <ul className={`grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4 xl:gap-6 2xl:grid-cols-5${ci === 0 ? " stagger-in" : ""}`}>
                {c.lessons.map((l, i) => (
                  <li key={l.href} className="flex">
                    <LessonCard lesson={l} n={i + 1} learned={learned.includes(l.href)} active={l.href === pathname} eager={ci === 0 && i < 2} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
                {c.lessons.map((l) => (
                  <IndexRow key={l.href} href={l.href} title={l.title} detail={learned.includes(l.href) ? C.learned : (l.read ?? C.note)} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

/** Tiến độ chung (một vạch cho mỗi bài chính, nhóm theo chặng) và nút mở bài chính đầu tiên chưa học. Lưới: nút cam duy nhất của trang; Danh sách: nút xám vì cột trái còn ở mọi trang Blog. */
function Resume({ chapters, learned, grid }: { chapters: Chapter[]; learned: string[]; grid: boolean }) {
  const all = chapters.flatMap((c) => c.lessons);
  const done = all.filter((l) => learned.includes(l.href)).length;
  const next = all.find((l) => !learned.includes(l.href));
  return (
    <div className={`rounded-card bg-card shadow-card p-4 ${grid ? "flex flex-col gap-4 sm:p-5 md:flex-row md:items-center md:gap-6" : "space-y-4"}`}>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="text-subhead font-semibold text-label tabular-nums" aria-live="polite">{C.progress(done, all.length)}</p>
          <InfoTip entry={C.tip} />
        </div>
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {chapters.map((c) => (
            <span key={c.slug} className="flex min-w-0 gap-0.5" style={{ flexGrow: c.lessons.length, flexBasis: 0 }}>
              {c.lessons.map((l) => (
                <span key={l.href} className={`h-1.5 min-w-0 flex-1 rounded-full transition-colors duration-micro ease-ios ${learned.includes(l.href) ? "bg-accent" : "bg-separator"}`} />
              ))}
            </span>
          ))}
        </div>
        {!next && <p className="mt-3 text-subhead text-label">{C.finished}</p>}
      </div>
      {next && (
        <Link
          href={next.href}
          className={`press inline-flex h-11 min-w-0 items-center justify-center rounded-control px-4 text-subhead font-semibold transition-colors duration-micro ease-ios ${
            grid ? "bg-accent text-on-accent md:max-w-sm" : "w-full bg-fill text-label hover:bg-fill-strong"
          }`}
        >
          <span className="truncate">{done ? C.resume(next.title) : C.start(next.title)}</span>
        </Link>
      )}
    </div>
  );
}

/** Thẻ một bài chính: ảnh đầu bài (ghi chú kiến thức không có ảnh: ô xám với biểu tượng sách), tiêu đề, số bài và thời gian đọc.
 * Thẻ cao bằng nhau trong một hàng (li là flex), dòng dưới cùng nằm sát đáy. */
function LessonCard({ lesson: l, n, learned, active, eager }: { lesson: Lesson; n: number; learned: boolean; active: boolean; eager: boolean }) {
  return (
    <Link href={l.href} aria-current={active ? "page" : undefined} className="group press press-card flex w-full flex-col overflow-hidden rounded-card bg-card shadow-card">
      <div className="relative aspect-[3/2] bg-card">
        {l.image ? (
          <Image
            src={l.image.src}
            alt=""
            fill
            sizes="(min-width: 1536px) 18vw, (min-width: 1280px) 23vw, (min-width: 768px) 31vw, 46vw"
            preload={eager}
            // Cùng file với ảnh đầu bài, hiện nguyên bản (xem ArticleBody). Sơ đồ SVG vẽ ở 720×480, đúng tỉ lệ ô ảnh
            unoptimized
            className={l.image.svg ? "object-contain" : "object-cover"}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-fill text-tertiary">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5v-15ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5v-15Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
        )}
        {learned && (
          <span className="absolute left-2 top-2 grid size-7 place-items-center rounded-full bg-card text-success shadow-thumb">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="sr-only">{C.learned}</span>
          </span>
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-2 border-t border-separator px-3 py-3 transition-colors duration-micro ease-ios sm:px-4 ${active ? "bg-fill" : "group-hover:bg-fill"}`}>
        <p className="line-clamp-3 text-subhead font-semibold text-label text-pretty sm:line-clamp-2">{l.title}</p>
        <p className="mt-auto text-footnote text-secondary">
          {C.lesson(n)} · {l.read ?? C.note}
        </p>
      </div>
    </Link>
  );
}
