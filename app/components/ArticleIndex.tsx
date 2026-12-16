"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { blog } from "@/app/content";
import type { IndexItem } from "@/lib/blog";
import { useIndexView } from "@/lib/indexView";
import { useLearned } from "@/lib/learned";
import { keepRelated } from "@/lib/personal";
import { usePersonal } from "@/lib/usePersonal";
import { PersonalBar } from "./PersonalToggle";
import { IndexRow } from "./IndexRow";

export type ArticleGroup = { key: string; label: string; items: IndexItem[] };

// Lộ trình học chỉ có danh sách, không vào lưới
const LIST_ONLY = "lo-trinh";
// Nổi bật (bài ghim): thẻ lớn hơn, 2 cột từ sm
const FEATURED = "highlight";

/** Dòng phụ: thời gian đọc, hoặc số bước của lộ trình (kèm số bước đã học khi đã bắt đầu). */
function detailOf(i: IndexItem, learned: string[]) {
  if (!i.steps) return i.read;
  const done = i.steps.filter((href) => learned.includes(href)).length;
  return done ? blog.path.progress(done, i.steps.length) : blog.split.steps(i.steps.length);
}

/** Index của /blog: Nổi bật (bài ghim), bài theo cấp độ (rồi lộ trình). Lưới: chỉ thẻ; Danh sách: chỉ dòng. */
export function ArticleIndex({ groups: all }: { groups: ArticleGroup[] }) {
  const view = useIndexView("blog");
  const learned = useLearned();
  // Cá nhân hóa: chỉ giữ bài nối với túi đồ; không bài nào nối thì hiện đủ. Lộ trình không có trên đồ thị nên luôn hiện đủ
  const personal = usePersonal();
  const kept = new Set(keepRelated(all.filter((g) => g.key !== LIST_ONLY).flatMap((g) => g.items), (i) => i.href, personal.hrefs));
  const groups = all.map((g) => ({ ...g, items: g.key === LIST_ONLY ? g.items : g.items.filter((i) => kept.has(i)) })).filter((g) => g.items.length);
  const pathname = usePathname();
  const grid = view === "grid";
  return (
    <div className="space-y-6">
      <PersonalBar state={personal} />
      {groups.map((g, gi) => {
        const cards = grid && g.key !== LIST_ONLY;
        const featured = g.key === FEATURED;
        return (
          <section key={g.key}>
            <h2 className={`mb-2 text-footnote text-secondary ${cards ? "" : "px-4"}`}>{g.label}</h2>
            {cards ? (
              <ul className={`${featured ? "grid grid-cols-1 gap-4 sm:grid-cols-2" : "grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"}${gi === 0 ? " stagger-in" : ""}`}>
                {g.items.map((i, n) => (
                  <li key={i.href}>
                    <ArticleCard item={i} active={i.href === pathname} eager={gi === 0 && n < 2} large={featured} />
                  </li>
                ))}
              </ul>
            ) : (
              // Lộ trình trong Lưới: danh sách không kéo hết chiều rộng trang
              <div className={`overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator ${grid ? "md:max-w-2xl" : ""}`}>
                {g.items.map((i) => (
                  <IndexRow key={i.href} href={i.href} title={i.title} detail={detailOf(i, learned)} />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function ArticleCard({ item, active, eager, large }: { item: IndexItem; active: boolean; eager: boolean; large: boolean }) {
  const img = item.image;
  return (
    <Link href={item.href} aria-current={active ? "page" : undefined} className="group press press-card block overflow-hidden rounded-card bg-card shadow-card">
      {img && (
        <div className={`relative bg-card ${large ? "aspect-[16/9] sm:aspect-[4/3]" : "aspect-[3/2]"}`}>
          <Image
            src={img.src}
            alt=""
            fill
            sizes={large ? "(min-width: 640px) 46vw, 100vw" : "(min-width: 1536px) 14vw, (min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"}
            preload={eager}
            // Same file as the article's first figure, served as it is (see ArticleBody)
            unoptimized
            className={img.svg ? "object-contain p-4" : "object-cover"}
          />
        </div>
      )}
      <div className={`px-4 py-3 transition-colors duration-micro ease-ios ${img ? "border-t border-separator" : ""} ${active ? "bg-fill" : "group-hover:bg-fill"}`}>
        <p className={`line-clamp-2 font-semibold text-label ${large ? "text-title3" : "text-subhead"}`}>{item.title}</p>
        {item.read && <p className="mt-1 text-footnote text-secondary">{item.read}</p>}
      </div>
    </Link>
  );
}
