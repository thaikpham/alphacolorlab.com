"use client";

import { useState } from "react";
import { SET_ARTICLE, sonyBodies, wiki } from "@/app/content";
import { menuHref, standIn } from "@/lib/bodies";
import { ownGear, toggleGear, useGear, writeGear } from "@/lib/gear";
import { CompareToggle } from "./Compare";
import { InfoTip } from "./InfoTip";
import { LinkRow } from "./LinkRow";

const T = wiki.product.own;

/** Trang một thân máy: "Tôi có máy này" cạnh nút So sánh. Vừa bấm thì hiện thẻ bước tiếp theo; lần sau vào lại không hiện, để trang không nhảy khi tải. */
export function OwnCamera({ slug, name }: { slug: string; name: string }) {
  const bag = useGear();
  const owned = bag.body.includes(slug);
  const [just, setJust] = useState(false);
  const menu = menuHref(slug);
  const other = standIn(slug);
  const press = () => {
    if (owned) writeGear(toggleGear(bag, "body", slug));
    else ownGear([{ cat: "body", id: slug }]);
    setJust(!owned);
  };
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={press} aria-pressed={owned} className="press inline-flex h-11 items-center gap-2 rounded-control bg-fill px-4 text-subhead font-medium text-label hover:bg-fill-strong">
          {owned && (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-success">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
          )}
          {owned ? T.added : T.add}
        </button>
        <CompareToggle item={{ slug, kind: "camera", name }} />
      </div>
      <div aria-live="polite" className="w-full empty:hidden">
        {just && owned && (
          <section>
            <div className="mb-3 flex items-center gap-1.5">
              <h2 className="text-title3 font-medium">{T.title(name)}</h2>
              <InfoTip entry={T.tip} />
            </div>
            <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
              {other && <p className="px-4 py-3 text-callout text-label text-pretty">{T.like(name, other)}</p>}
              {menu && <LinkRow href={menu} title={T.menu(name)} />}
              {sonyBodies.some((b) => b.slug === slug && b.decoded) && <LinkRow href={SET_ARTICLE} title={T.set} />}
              <LinkRow href="/tai-khoan" title={T.bag} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
