"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { wiki } from "@/app/content";
import { millions, rangeOf, STRETCH } from "@/lib/advisor/budget";
import { LEVELS, type AdviceItem, type Level } from "@/lib/advisor/advice";
import { jobOf, painsOf } from "@/lib/advisor/kits";
import type { CameraFacts } from "@/lib/advisor/fit";
import { photoOf, questionsFor, toHash } from "@/lib/advisor/questions";
import type { Saved } from "@/lib/advisor/store";
import { menuHref } from "@/lib/bodies";
import { compareHref } from "@/lib/compare";
import { hasGear, ownGear, useGear } from "@/lib/gear";
import { CameraGrid, useLineup } from "./AdvisorLineup";
import { BeforeAfter } from "./BeforeAfter";
import { Button, buttonClass } from "./Button";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";
import { useWikiItems, type IndexItem } from "./ProductIndex";
import { Segmented } from "./Segmented";

const R = wiki.advisor.result;
/** Mã công thức và đường dẫn bài học sang tên, server truyền xuống. */
export type LinkTitles = { recipes: Record<string, string>; lessons: Record<string, string> };
const card = "overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator";

/** Vấn đề có cặp ảnh trước và sau: public/advisor/vs-<mã>-a.webp và -b.webp (npm run advisor:photos). */
const PAIRS = ["blur", "noise", "bokeh", "reach", "wide", "shake", "color"];

/** Kết quả tư vấn: tên gu và ảnh so sánh, ba mức (3 cột từ xl, dưới xl chọn bằng segmented), trả lời nỗi lo, đường nâng cấp, đổi thử một câu, màu và bài học. */
export function AdvisorResult({ saved: { advice, request }, titles, pool, priceDate, onAgain, onEdit }: { saved: Saved; titles: LinkTitles; pool: CameraFacts[]; priceDate: string; onAgain: () => void; onEdit: (question: string) => void }) {
  const items = useWikiItems();
  const find = (slug: string) => items.find((i) => i.slug === slug);
  const [shown, setShown] = useState<Level>(advice.pick);
  const [done, setDone] = useState("");
  const { answers, owned } = request;
  const next = find(advice.next.slug);
  const recipe = advice.recipe && titles.recipes[advice.recipe];
  const lessons = advice.lessons.filter((l) => titles.lessons[l]);
  const pair = painsOf(answers).find((p) => PAIRS.includes(p));
  const worry = R.worries[answers.worry[0]];
  const above = LEVELS[LEVELS.indexOf(advice.pick) + 1] as Level | undefined;
  const namesOf = (level: Level) => new Intl.ListFormat("vi").format(advice.tiers[level].items.flatMap((i) => find(i.slug)?.name ?? []));

  const good = advice.tiers.good;
  const priced = LEVELS.some((l) => advice.tiers[l].total);

  const link = () => `${location.origin}${location.pathname}${toHash(request)}`;
  const copy = (key: string, text: string) => navigator.clipboard.writeText(text).then(() => { setDone(key); setTimeout(() => setDone(""), 2000); }).catch(() => {});
  const copyList = (level: Level) =>
    copy(level, [R.listTitle(R.tiers[level]), ...advice.tiers[level].items.flatMap((i) => { const p = find(i.slug); return p ? `- ${p.name}${p.code !== p.name ? ` (${p.code})` : ""}` : []; }), ...(advice.tiers[level].total ? [R.price.listTotal(millions(advice.tiers[level].total), priceDate)] : []), link()].join("\n"));
  const share = () => (typeof navigator.share === "function" ? navigator.share({ title: R.title, url: link() }).catch(() => {}) : copy("link", link()));

  return (
    <div className="space-y-10">
      <section className={pair ? "grid items-start gap-6 lg:grid-cols-2 xl:gap-10" : "max-w-article"}>
        <div>
          <h2 className="text-title font-semibold text-label text-balance">{R.personas[jobOf(answers)]}</h2>
          <p className="mt-3 text-body leading-relaxed text-label text-pretty">{advice.need}</p>
          {advice.wait && (
            <div className="mt-4 rounded-card bg-warning-fill p-4">
              <h3 className="text-callout font-semibold text-label">{R.wait}</h3>
              <p className="mt-1 text-callout text-label text-pretty">{advice.wait}</p>
            </div>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={share}><span aria-live="polite">{done === "link" ? R.copied : R.share}</span></Button>
            <Button onClick={onAgain}>{R.again}</Button>
          </div>
        </div>
        {pair && (
          <div>
            <div className="mb-3 flex items-center gap-1.5">
              <h3 className="text-callout font-semibold text-label">{R.versus.title}</h3>
              <InfoTip entry={{ term: R.versus.title, lines: [{ t: R.versus.tip }] }} />
            </div>
            <BeforeAfter before={`/advisor/vs-${pair}-a.webp`} after={`/advisor/vs-${pair}-b.webp`} labels={R.versus} />
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center gap-1.5">
          <h2 className="text-title3 font-medium text-label">{R.tiersLabel}</h2>
          {priced && <InfoTip entry={{ term: R.price.term, lines: R.price.tip(priceDate) }} />}
        </div>
        {!!good.over && !!good.total && <p className="mb-4 max-w-article rounded-card bg-fill p-4 text-callout text-label text-pretty">{(owned.body.includes(good.body) ? R.price.startsOwn : R.price.starts)(millions(good.total))}</p>}
        <Segmented className="mb-4 max-w-md xl:hidden" options={LEVELS.map((l) => ({ value: l, label: R.tiers[l] }))} value={shown} onChange={setShown} label={R.tiersLabel} mode="radio" optionClass="h-11 text-subhead" />
        <div className="grid gap-4 xl:grid-cols-3">
          {LEVELS.map((level, n) => {
            const tier = advice.tiers[level];
            const body = find(tier.body);
            const kept = owned.body.includes(tier.body);
            const lens = tier.items.map((i) => find(i.slug)).find((p) => p?.kind === "lens");
            const said = new Set(n ? advice.tiers[LEVELS[n - 1]].items.map((i) => i.fits) : []);
            return (
              <article key={level} className={`flex-col ${card} ${level === shown ? "flex" : "hidden xl:flex"}`}>
                <div className="px-4 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-title3 font-semibold text-label">{R.tiers[level]}</h3>
                    {level === advice.pick && <span className="rounded-badge bg-accent/10 px-2 py-0.5 text-footnote font-semibold text-accent-text">{R.pick}</span>}
                  </div>
                  <div aria-hidden="true" className="my-4 flex h-28 items-center justify-center gap-4">
                    {[body, lens].map((p) => p && <Link key={p.slug} href={p.href} tabIndex={-1} className="h-full min-w-0 flex-1"><Image src={p.image} alt="" width={192} height={144} sizes="192px" className="size-full object-contain" /></Link>)}
                  </div>
                  {!!tier.total && (
                    <div className="mb-3">
                      <p className="text-title2 font-semibold text-label tabular-nums">{R.price.total(millions(tier.total))}</p>
                      {rangeOf(answers) && <p className="text-subhead text-secondary tabular-nums">{tier.over ? R.price.over(millions(tier.over)) : R.price.within}</p>}
                    </div>
                  )}
                  <p className="text-callout text-label text-pretty">{tier.summary}</p>
                  {kept && body && <p className="mt-2 text-footnote text-secondary">{`${R.body} ${body.name}, ${R.owned}`}</p>}
                  {level === advice.pick && <Point label={R.why} text={advice.pickWhy} />}
                </div>
                {/* Ba cột cạnh nhau thì không nhắc lại lý do đã nói ở mức dưới */}
                {tier.items.map((i) => <Item key={i.slug} item={i} product={find(i.slug)} repeated={said.has(i.fits)} priced={!!tier.total} />)}
                <div className="flex-1 px-4 pt-1 pb-4">
                  <Point label={R.gain[level]} text={tier.gain} />
                  <Point label={R.stop} text={tier.stopIf} />
                </div>
                <div className="space-y-2 p-4">
                  <Button variant={level === advice.pick ? "primary" : "secondary"} className="w-full justify-center" onClick={() => copyList(level)}><span aria-live="polite">{done === level ? R.copied : R.copy}</span></Button>
                  {body && <OwnKit body={body} items={tier.items.flatMap((i) => find(i.slug) ?? [])} />}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-6">
        <OtherCamera pool={pool} saved={{ advice, request }} />
        <section>
          <h2 className="mb-3 text-title3 font-medium text-label">{R.shop.title}</h2>
          <div className={card}>
            {([[R.shop.try, [R.shop.hold, ...R.shop.tries[jobOf(answers)]]], [R.shop.ask, R.shop.asks]] as const).map(([label, lines]) => (
              <div key={label} className="p-4">
                <h3 className="text-callout font-semibold text-label">{label}</h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-subhead text-label marker:text-tertiary">{lines.map((l) => <li key={l} className="text-pretty">{l}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-6">
        <section>
          <h2 className="mb-3 text-title3 font-medium text-label">{R.path}</h2>
          <ol className={card}>
            <Step label={R.steps.now} name={namesOf(advice.pick)} text={advice.tiers[advice.pick].gain} price={advice.tiers[advice.pick].total} image={find(advice.tiers[advice.pick].body)?.image} />
            {next && <Step label={R.steps.next} name={next.name} href={next.href} text={advice.next.why} image={next.image} price={advice.next.price} />}
            {above && advice.tiers[above].body !== advice.next.slug && <Step label={R.steps.later} name={namesOf(above)} text={advice.tiers[above].gain} price={advice.tiers[above].total} image={find(advice.tiers[above].body)?.image} />}
          </ol>
        </section>
        <div className="space-y-10">
          {worry && (
            <section>
              <h2 className="mb-3 text-title3 font-medium text-label">{worry.title}</h2>
              <div className={card}>
                <p className="px-4 py-4 text-callout text-label text-pretty">{worry.text}</p>
                {worry.href && worry.link && <LinkRow href={worry.href} title={worry.link} />}
              </div>
            </section>
          )}
          {(recipe || lessons.length > 0) && (
            <section>
              <h2 className="mb-3 text-title3 font-medium text-label">{R.more}</h2>
              <div className={card}>
                {recipe && <LinkRow href={`/colors/${advice.recipe}`} title={recipe} trailing={R.recipe} />}
                {lessons.map((l) => <LinkRow key={l} href={l} title={titles.lessons[l]} trailing={R.lesson} />)}
              </div>
            </section>
          )}
        </div>
      </div>

      <section>
        <h2 className="mb-3 text-title3 font-medium text-label">{R.retry}</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {questionsFor(answers).filter((q) => q.id !== "start").map((q) => {
            const [first] = answers[q.id];
            return (
              <li key={q.id}>
                <button type="button" onClick={() => onEdit(q.id)} className="press flex h-full w-full flex-col overflow-hidden rounded-card bg-card text-left shadow-card">
                  <Image src={photoOf(q, first)} alt="" width={640} height={427} unoptimized className="aspect-[3/2] w-full bg-fill-strong object-cover" />
                  <span className="flex flex-1 flex-col p-3">
                    <span className="flex-1 text-footnote text-secondary text-pretty">{q.q}</span>
                    <span className="mt-1 text-subhead font-semibold text-label text-pretty">{answers[q.id].map((id) => q.options.find(([o]) => o === id)?.[1]).join("; ")}</span>
                    <span className="mt-2 text-subhead font-semibold text-accent-text">{R.change}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

/** Khách đã có đúng bộ này: thêm cả bộ vào túi đồ, chọn máy đó làm "Máy của bạn", rồi nút thành lối vào bài menu của máy. */
function OwnKit({ body, items }: { body: IndexItem; items: IndexItem[] }) {
  const cats = { camera: "body", lens: "lens", accessory: "acc" } as const;
  const kit = [body, ...items].map((p) => ({ cat: cats[p.kind], id: p.slug }));
  const owned = hasGear(useGear(), kit);
  const menu = menuHref(body.slug);
  const wide = "w-full justify-center";
  return owned ? (
    <Link href={menu ?? "/tai-khoan"} className={buttonClass("secondary", wide)}>{menu ? R.ownNext(body.name) : R.ownBag}</Link>
  ) : (
    <Button className={wide} onClick={() => ownGear(kit)}>{R.own}</Button>
  );
}

/** Khách nhắm sẵn một mẫu: mẫu đó hợp tới đâu, xem và so với máy nên mua. Dưới là những máy khác cũng hợp mà không nằm trong ba mức. */
function OtherCamera({ pool, saved: { advice, request } }: { pool: CameraFacts[]; saved: Saved }) {
  const O = R.other;
  const { fit, gone, from } = useLineup(pool, request.answers);
  const [slug, setSlug] = useState("");
  const all = [...fit, ...gone.flatMap((g) => g.items)].sort((x, y) => x.name.localeCompare(y.name, "vi", { numeric: true }));
  const chosen = all.find((i) => i.slug === slug);
  const reason = gone.find((g) => g.items.some((i) => i.slug === slug))?.reason;
  const inKits = LEVELS.map((l) => advice.tiers[l].body);
  const mine = useWikiItems().find((i) => i.slug === advice.tiers[advice.pick].body);
  const limit = (rangeOf(request.answers)?.[1] ?? Infinity) * STRETCH;
  const also = fit.filter((i) => !inKits.includes(i.slug) && !request.owned.body.includes(i.slug) && (from.get(i.slug) ?? 0) <= limit);
  const link = "inline-flex min-h-11 items-center text-subhead font-semibold text-accent-text underline-offset-2 hover:underline";
  return (
    <section>
      <h2 className="mb-3 text-title3 font-medium text-label">{O.title}</h2>
      <div className={card}>
        <div className="p-4">
          <select aria-label={O.title} value={slug} onChange={(e) => setSlug(e.target.value)} className="block h-11 w-full rounded-control border border-separator bg-card px-3 text-callout text-label">
            <option value="">{O.choose}</option>
            {all.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}
          </select>
          <div aria-live="polite">
            {from.has(slug) && <p className="mt-3 text-callout font-semibold text-label tabular-nums">{R.price.from(millions(from.get(slug)! * 1e6))}</p>}
            {chosen && <p className="mt-3 text-callout text-label text-pretty">{inKits.includes(slug) ? O.same : reason ? O.out(wiki.advisor.lineup.out[reason]) : O.fit}</p>}
          </div>
          {chosen && (
            <div className="flex flex-wrap gap-x-5">
              <Link href={chosen.href} className={link}>{O.open(chosen.name)}</Link>
              {mine && mine.slug !== slug && <Link href={compareHref({ items: [mine, chosen].map((i) => ({ slug: i.slug, kind: "camera", name: i.name })) })} className={link}>{O.compare(mine.name)}</Link>}
            </div>
          )}
        </div>
        {also.length > 0 && (
          <div className="p-4">
            <h3 className="text-callout font-semibold text-label">{O.also}</h3>
            <CameraGrid items={also} from={from} className="-mx-1.5 mt-2 grid-cols-3 sm:grid-cols-4" />
          </div>
        )}
      </div>
    </section>
  );
}

function Step({ label, name, text, price, image, href }: { label: string; name: string; text: string; price?: number; image?: string; href?: string }) {
  return (
    <li className="flex items-start gap-3 px-4 py-4">
      {image && <Image src={image} alt="" width={96} height={72} sizes="64px" className="h-12 w-16 flex-shrink-0 object-contain" />}
      <div className="min-w-0 flex-1">
        <p className="text-footnote font-semibold text-secondary">{label}</p>
        {href ? <Link href={href} className="-my-2 inline-flex min-h-11 items-center text-callout font-semibold text-label hover:text-accent-text">{name}</Link> : <p className="text-callout font-semibold text-label text-pretty">{name}</p>}
        {!!price && <p className="text-subhead text-secondary tabular-nums">{R.price.total(millions(price))}</p>}
        <p className="mt-1 text-subhead text-label text-pretty">{text}</p>
      </div>
    </li>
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

function Item({ item, product, repeated, priced }: { item: AdviceItem; product?: IndexItem; repeated: boolean; priced: boolean }) {
  if (!product) return null;
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <Image src={product.image} alt="" width={96} height={72} sizes="64px" className="h-12 w-16 flex-shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <Link href={product.href} className="-my-2 inline-flex min-h-11 items-center text-callout font-semibold text-label hover:text-accent-text">{product.name}</Link>
        {priced && <p className="mb-1 text-subhead text-secondary tabular-nums">{item.kit ? R.price.kit : item.price ? R.price.about(millions(item.price)) : R.price.none}</p>}
        <p className="text-subhead text-label text-pretty">{item.does}</p>
        <p className={`mt-1 text-subhead text-secondary text-pretty ${repeated ? "xl:hidden" : ""}`}>{item.fits}</p>
      </div>
    </div>
  );
}
