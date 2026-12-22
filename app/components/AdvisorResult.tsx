"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { wiki } from "@/app/content";
import { LEVELS, type AdviceItem, type Level } from "@/lib/advisor/advice";
import type { Saved } from "@/lib/advisor/store";
import { Button } from "./Button";
import { LinkRow } from "./LinkRow";
import { useWikiItems, type IndexItem } from "./ProductIndex";
import { Segmented } from "./Segmented";

const R = wiki.advisor.result;
/** Mã công thức và đường dẫn bài học sang tên, server truyền xuống. */
export type LinkTitles = { recipes: Record<string, string>; lessons: Record<string, string> };
const card = "overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator";

/** Kết quả tư vấn: nhu cầu, ba mức (3 cột từ xl, dưới xl chọn bằng segmented), món tiếp theo, màu và bài học. */
export function AdvisorResult({ saved: { advice, owned }, titles, onAgain }: { saved: Saved; titles: LinkTitles; onAgain: () => void }) {
  const items = useWikiItems();
  const find = (slug: string) => items.find((i) => i.slug === slug);
  const [shown, setShown] = useState<Level>(advice.pick);
  const next = find(advice.next.slug);
  const recipe = advice.recipe && titles.recipes[advice.recipe];
  const lessons = advice.lessons.filter((l) => titles.lessons[l]);

  return (
    <div className="space-y-8">
      <section className="max-w-article">
        <h2 className="sr-only">{R.title}</h2>
        <p className="text-body leading-relaxed text-label text-pretty">{advice.need}</p>
        {advice.wait && (
          <div className="mt-4 rounded-card bg-warning-fill p-4">
            <h3 className="text-callout font-semibold text-label">{R.wait}</h3>
            <p className="mt-1 text-callout text-label text-pretty">{advice.wait}</p>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-title3 font-medium text-label">{R.tiersLabel}</h2>
        <Segmented className="mb-4 max-w-md xl:hidden" options={LEVELS.map((l) => ({ value: l, label: R.tiers[l] }))} value={shown} onChange={setShown} label={R.tiersLabel} mode="radio" optionClass="h-11 text-subhead" />
        <div className="grid items-start gap-4 xl:grid-cols-3">
          {LEVELS.map((level) => {
            const tier = advice.tiers[level];
            const body = find(tier.body);
            const kept = owned.includes(tier.body);
            return (
              <article key={level} className={`${card} ${level === shown ? "" : "hidden xl:block"}`}>
                <div className="px-4 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-title3 font-semibold text-label">{R.tiers[level]}</h3>
                    {level === advice.pick && <span className="rounded-badge bg-accent/10 px-2 py-0.5 text-footnote font-semibold text-accent-text">{R.pick}</span>}
                  </div>
                  <p className="mt-1 text-callout text-label text-pretty">{tier.summary}</p>
                  {kept && body && <p className="mt-2 text-footnote text-secondary">{`${R.body} ${body.name}, ${R.owned}`}</p>}
                  {level === advice.pick && <Point label={R.why} text={advice.pickWhy} />}
                </div>
                {tier.items.map((i) => <Item key={i.slug} item={i} product={find(i.slug)} />)}
                <div className="px-4 pt-1 pb-4">
                  <Point label={R.gain[level]} text={tier.gain} />
                  <Point label={R.stop} text={tier.stopIf} />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {next && (
        <section className="max-w-article">
          <h2 className="mb-3 text-title3 font-medium text-label">{R.next}</h2>
          <div className={card}><Item item={{ slug: next.slug, does: advice.next.why, fits: "" }} product={next} /></div>
        </section>
      )}

      {(recipe || lessons.length > 0) && (
        <section className="max-w-article">
          <h2 className="mb-3 text-title3 font-medium text-label">{R.more}</h2>
          <div className={card}>
            {recipe && <LinkRow href={`/colors/${advice.recipe}`} title={recipe} trailing={R.recipe} />}
            {lessons.map((l) => <LinkRow key={l} href={l} title={titles.lessons[l]} trailing={R.lesson} />)}
          </div>
        </section>
      )}

      <Button onClick={onAgain}>{R.again}</Button>
    </div>
  );
}

function Point({ label, text }: { label: string; text: string }) {
  return (
    <div className="mt-3">
      <p className="text-footnote font-semibold text-secondary">{label}</p>
      <p className="text-subhead text-label text-pretty">{text}</p>
    </div>
  );
}

function Item({ item, product }: { item: AdviceItem; product?: IndexItem }) {
  if (!product) return null;
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <Image src={product.image} alt="" width={96} height={72} sizes="64px" className="h-12 w-16 flex-shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <Link href={product.href} className="-my-2 inline-flex min-h-11 items-center text-callout font-semibold text-label hover:text-accent-text">{product.name}</Link>
        <p className="text-subhead text-label text-pretty">{item.does}</p>
        {item.fits && <p className="mt-1 text-subhead text-secondary text-pretty">{item.fits}</p>}
      </div>
    </div>
  );
}
