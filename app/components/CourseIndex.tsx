"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { blog } from "@/app/content";
import type { Chapter, Lesson } from "@/lib/blog";
import { useLearned } from "@/lib/learned";
import { useDueCount } from "@/lib/quiz";
import { InfoTip } from "./InfoTip";
import { LearnedCircle } from "./PathSteps";

const C = blog.course;

/** Chặng đang mở trong cây: chặng chứa trang hiện tại; ở /blog là chặng của bài chính đầu tiên chưa học. */
function currentChapter(chapters: Chapter[], pathname: string, learned: string[]) {
  const here = chapters.find((c) => c.href === pathname || [...c.lessons, ...c.more, ...c.terms].some((l) => l.href === pathname));
  return (here ?? chapters.find((c) => c.lessons.some((l) => !learned.includes(l.href))) ?? chapters[0])?.slug;
}

/** Cột trái của Blog (luôn 2 cột): tiến độ và nút Học tiếp, rồi cây 9 chặng. Mỗi chặng là một hàng (tên dẫn tới trang chặng, nút mũi tên mở hoặc đóng);
 * mở ra thì có bài chính đánh số, Đọc thêm và Thuật ngữ. Chặng chứa trang đang đọc tự mở và hàng đang đọc được cuộn vào vùng nhìn của cột. */
export function CourseTree({ chapters }: { chapters: Chapter[] }) {
  const learned = useLearned();
  const pathname = usePathname();
  const current = currentChapter(chapters, pathname, learned);
  // Người dùng tự mở hoặc đóng thì giữ lựa chọn đó; chưa chạm thì chỉ chặng hiện tại mở
  const [chosen, setChosen] = useState<Record<string, boolean>>({});
  const ref = useRef<HTMLElement>(null);

  // Hàng đang đọc nằm ngoài vùng nhìn của cột (cột tự cuộn ở md+): cuộn riêng cột đó, không cuộn trang
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>("[aria-current='page']");
    let box = el?.parentElement ?? null;
    while (box && getComputedStyle(box).overflowY !== "auto") box = box.parentElement;
    if (!el || !box || box.clientHeight === 0) return;
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - b.height / 3;
  }, [pathname]);

  return (
    <nav ref={ref} aria-label={C.label}>
      <Resume chapters={chapters} learned={learned} compact />
      <ol className="mt-4 space-y-1">
        {chapters.map((c) => {
          const open = chosen[c.slug] ?? c.slug === current;
          const done = c.lessons.filter((l) => learned.includes(l.href)).length;
          const active = pathname === c.href;
          return (
            <li key={c.slug}>
              <div className="flex items-center gap-1">
                <Link
                  href={c.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-control px-3 py-2 transition-colors duration-micro ease-ios hover:bg-fill ${active ? "bg-fill" : ""}`}
                >
                  <span className="min-w-0 flex-1 text-subhead font-semibold text-label text-pretty">{C.chapter(c.n, c.title)}</span>
                  <span className="flex-shrink-0 text-footnote text-secondary tabular-nums">{C.chapterProgress(done, c.lessons.length)}</span>
                </Link>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`tree-${c.slug}`}
                  aria-label={C.toggle(c.title)}
                  onClick={() => setChosen((s) => ({ ...s, [c.slug]: !open }))}
                  className="grid size-11 flex-shrink-0 place-items-center rounded-control text-tertiary transition-colors duration-micro ease-ios hover:bg-fill"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`transition duration-short ease-ios ${open ? "rotate-90" : ""}`}>
                    <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
              {open && (
                <div id={`tree-${c.slug}`} className="mb-2 ml-3 border-l border-separator pl-2">
                  <ol>
                    {c.lessons.map((l, i) => (
                      <TreeRow key={l.href} lesson={l} n={i + 1} on={learned.includes(l.href)} active={pathname === l.href} />
                    ))}
                  </ol>
                  {c.more.length > 0 && <Extras label={C.more} items={c.more} learned={learned} pathname={pathname} />}
                  {c.terms.length > 0 && <Extras label={C.terms} items={c.terms} learned={learned} pathname={pathname} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4 space-y-1">
        <ToolLink href="/blog/ten-menu" active={pathname === "/blog/ten-menu"}>{blog.menuNames.title}</ToolLink>
        {learned.length > 0 && <ToolLink href="/blog/tien-do" active={pathname === "/blog/tien-do"}>{blog.transfer.title}</ToolLink>}
      </div>
    </nav>
  );
}

/** Trang tiện ích ở cuối cây giáo trình, không thuộc chặng nào. */
function ToolLink({ href, active, children }: { href: string; active: boolean; children: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-control px-3 py-2 text-subhead text-label transition-colors duration-micro ease-ios hover:bg-fill ${active ? "bg-fill font-semibold" : ""}`}
    >
      {children}
    </Link>
  );
}

function Extras({ label, items, learned, pathname }: { label: string; items: Lesson[]; learned: string[]; pathname: string }) {
  return (
    <>
      <h3 className="px-3 pt-3 pb-1 text-footnote text-secondary">{label}</h3>
      <ul>
        {items.map((l) => (
          <TreeRow key={l.href} lesson={l} on={learned.includes(l.href)} active={pathname === l.href} />
        ))}
      </ul>
    </>
  );
}

/** Một bài trong cây: vòng tròn số thứ tự (bài chính) hoặc vòng trống (Đọc thêm, Thuật ngữ), thành dấu kiểm khi đã học. */
function TreeRow({ lesson: l, n, on, active }: { lesson: Lesson; n?: number; on: boolean; active: boolean }) {
  return (
    <li>
      <Link
        href={l.href}
        aria-current={active ? "page" : undefined}
        className={`group flex min-h-11 items-center gap-3 rounded-control px-2 py-2 transition-colors duration-micro ease-ios hover:bg-fill ${active ? "bg-fill" : ""}`}
      >
        <LearnedCircle on={on} n={n} />
        <span className={`min-w-0 flex-1 text-subhead text-label text-pretty ${active ? "font-semibold" : ""}`}>{l.title}</span>
        {on && <span className="sr-only">{C.learned}</span>}
      </Link>
    </li>
  );
}

/** Tiến độ chung (một vạch cho mỗi bài chính, nhóm theo chặng) và nút mở bài chính đầu tiên chưa học.
 * Trang tổng quan: nút cam duy nhất của màn. compact (cột trái): nút cam khi cột trái là cả màn (điện thoại), xám từ md vì cột phải đã có nút cam hoặc bài đang đọc. */
function Resume({ chapters, learned, compact = false }: { chapters: Chapter[]; learned: string[]; compact?: boolean }) {
  const all = chapters.flatMap((c) => c.lessons);
  const done = all.filter((l) => learned.includes(l.href)).length;
  const next = all.find((l) => !learned.includes(l.href));
  const due = useDueCount();
  return (
    <div className={`rounded-card bg-card shadow-card p-4 ${compact ? "space-y-4" : "flex flex-col gap-4 sm:p-5 lg:flex-row lg:items-center lg:gap-6"}`}>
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
      {(next || due > 0) && (
        <div className={`flex min-w-0 flex-col gap-2 ${compact ? "" : "lg:max-w-sm"}`}>
          {next && (
            <Link
              href={next.href}
              className={`press inline-flex h-11 min-w-0 items-center justify-center rounded-control px-4 text-subhead font-semibold transition-colors duration-micro ease-ios ${
                compact ? "w-full bg-accent text-on-accent md:bg-fill md:text-label md:hover:bg-fill-strong" : "bg-accent text-on-accent"
              }`}
            >
              <span className="truncate">{done ? C.resume(next.title) : C.start(next.title)}</span>
            </Link>
          )}
          {due > 0 && (
            <Link
              href="/blog/on-tap"
              className="press inline-flex h-11 items-center justify-center rounded-control bg-fill px-4 text-subhead font-semibold text-label transition-colors duration-micro ease-ios hover:bg-fill-strong"
            >
              {blog.quiz.due(due)}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

/** Cột phải của /blog khi chưa chọn bài (md+): tiêu đề, tiến độ với nút cam Học tiếp, rồi 9 thẻ chặng (ảnh bìa là ảnh đầu bài chính đầu tiên có ảnh). */
export function CourseOverview({ chapters }: { chapters: Chapter[] }) {
  const learned = useLearned();
  return (
    <div className="px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
      <h1 className="mb-8 text-display font-light">{blog.list.title}</h1>
      <Resume chapters={chapters} learned={learned} />
      <ul className="mt-8 grid gap-3 sm:gap-4 lg:grid-cols-2 xl:gap-6 2xl:grid-cols-3">
        {chapters.map((c, i) => {
          const cover = c.lessons.find((l) => l.image)?.image;
          const done = c.lessons.filter((l) => learned.includes(l.href)).length;
          return (
            <li key={c.slug} className="flex">
              <Link href={c.href} className="group press press-card flex w-full flex-col overflow-hidden rounded-card bg-card shadow-card">
                <div className="relative aspect-[3/2] bg-card">
                  {cover ? (
                    <Image
                      src={cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 1536px) 26vw, (min-width: 1024px) 34vw, 90vw"
                      preload={i < 2}
                      // Cùng file với ảnh đầu bài, hiện nguyên bản (xem ArticleBody)
                      unoptimized
                      className={cover.svg ? "object-contain" : "object-cover"}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-fill" />
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-3 border-t border-separator px-4 py-4 transition-colors duration-micro ease-ios group-hover:bg-fill">
                  <h2 className="text-callout font-semibold text-label text-pretty">{C.chapter(c.n, c.title)}</h2>
                  <div className="mt-auto flex items-center gap-3">
                    <span className="flex flex-1 gap-1" aria-hidden="true">
                      {c.lessons.map((l) => (
                        <span key={l.href} className={`h-1.5 flex-1 rounded-full ${learned.includes(l.href) ? "bg-accent" : "bg-separator"}`} />
                      ))}
                    </span>
                    <span className="text-footnote text-secondary tabular-nums">{C.progress(done, c.lessons.length)}</span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
