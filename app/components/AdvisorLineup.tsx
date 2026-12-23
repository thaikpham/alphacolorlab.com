"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { wiki } from "@/app/content";
import { millions } from "@/lib/advisor/budget";
import { outOf, REASONS, type CameraFacts, type Reason } from "@/lib/advisor/fit";
import { questionsFor, type Answers } from "@/lib/advisor/questions";
import { InfoTip } from "./InfoTip";
import { useWikiItems, type IndexItem } from "./ProductIndex";

const A = wiki.advisor;
/** from: giá máy kèm ống rẻ nhất, triệu đồng. */
export type Lineup = { from: Map<string, number>; fit: IndexItem[]; gone: { reason: Reason; items: IndexItem[] }[] };

/** So mọi máy trong Product Wiki với các câu đã trả lời: máy còn hợp, và máy bị loại xếp theo lý do. */
export function useLineup(pool: CameraFacts[], answers: Answers): Lineup {
  const items = useWikiItems();
  return useMemo(() => {
    const why = new Map(pool.map((c) => [c.slug, outOf(c, answers)]));
    const list = items.filter((i) => why.has(i.slug));
    return {
      from: new Map(pool.flatMap((c) => (c.from ? [[c.slug, c.from] as const] : []))),
      fit: list.filter((i) => !why.get(i.slug)),
      gone: REASONS.map((reason) => ({ reason, items: list.filter((i) => why.get(i.slug) === reason) })).filter((g) => g.items.length),
    };
  }, [items, pool, answers]);
}

/** Lưới máy ảnh, mỗi máy là link tới trang sản phẩm trong Product Wiki. */
export function CameraGrid({ items, from, className }: { items: IndexItem[]; from: Lineup["from"]; className: string }) {
  return (
    <ul className={`grid gap-1 ${className}`}>
      {items.map((i) => (
        <li key={i.slug} className="transition-opacity duration-long ease-ios motion-reduce:transition-none starting:opacity-0">
          <Link href={i.href} className="flex h-full min-h-11 flex-col items-center rounded-control p-1.5 text-center transition-colors duration-micro ease-ios hover:bg-fill">
            <Image src={i.image} alt="" width={96} height={72} sizes="72px" className="h-10 w-full object-contain" />
            <span className="mt-1 text-footnote text-label">{i.name}</span>
            {from.has(i.slug) && <span className="text-footnote text-secondary tabular-nums">{A.lineup.from(millions(from.get(i.slug)! * 1e6))}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Trong lúc hỏi: máy nào còn hợp, máy nào bị loại vì sao, và câu trả lời tới giờ nói máy cần làm được gì. lineup null: khách đã có máy Sony, kết quả còn tùy đồ đang có. */
export function AdvisorLineup({ answers, lineup, lenses, priceDate }: { answers: Answers; lineup: Lineup | null; lenses: number; priceDate: string }) {
  const needs = questionsFor(answers).flatMap((q) => (answers[q.id] ?? []).map((id) => A.notes[q.id === "miss" || q.id === "vmiss" ? "pain" : q.id]?.[id])).filter(Boolean);
  const gone = lineup?.gone.reduce((n, g) => n + g.items.length, 0) ?? 0;
  if (!lineup && !needs.length) return null;
  return (
    <aside className="divide-y divide-separator rounded-card bg-card shadow-card">
      {needs.length > 0 && (
        <div className="p-4">
          <h2 className="text-callout font-semibold text-label">{A.lineup.needs}</h2>
          <ul className="mt-2 space-y-1.5">
            {needs.map((n) => <li key={n} className="text-subhead text-label transition-opacity duration-long ease-ios motion-reduce:transition-none starting:opacity-0">{n}</li>)}
          </ul>
        </div>
      )}
      {lineup && (
        <div className="p-4">
          <div className="flex items-center gap-1.5">
            <h2 className="text-callout font-semibold text-label tabular-nums">{A.lineup.title(lineup.fit.length)}</h2>
            <InfoTip entry={{ term: A.result.price.term, lines: A.lineup.fromTip(priceDate) }} />
          </div>
          <CameraGrid items={lineup.fit} from={lineup.from} className="-mx-1.5 mt-2 grid-cols-3" />
        </div>
      )}
      {lineup && gone > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer items-center px-4 py-2 text-subhead font-semibold text-label tabular-nums">{A.lineup.gone(gone)}</summary>
          <dl className="space-y-3 px-4 pb-4">
            {lineup.gone.map(({ reason, items }) => (
              <div key={reason}>
                <dt className="text-footnote text-secondary">{A.lineup.out[reason]}</dt>
                <dd className="flex flex-wrap gap-x-4">
                  {items.map((i) => <Link key={i.slug} href={i.href} className="inline-flex min-h-11 items-center text-subhead text-label underline-offset-2 hover:text-accent-text hover:underline">{i.name}</Link>)}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      {lineup && <Link href="/wiki" className="flex min-h-11 items-center px-4 py-2 text-subhead font-semibold text-accent-text tabular-nums hover:underline">{A.lineup.wiki(lineup.fit.length + gone, lenses)}</Link>}
    </aside>
  );
}
