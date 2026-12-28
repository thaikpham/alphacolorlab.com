"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { landing, sonyBodies } from "@/app/content";
import { menuHref } from "@/lib/bodies";
import { ownGear } from "@/lib/gear";
import { track } from "@/lib/stats";

const N = landing.needs;
const row = "group flex w-full items-center gap-4 p-3 text-left transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong md:flex-col md:items-stretch md:gap-0 md:p-0";
const chip = "press inline-flex h-11 items-center justify-center rounded-full bg-fill px-3 text-subhead font-medium text-label hover:bg-fill-strong";

/** Ba lối theo nhu cầu ở màn 2 của trang chủ: một thẻ, dưới md là ba hàng, từ md là ba cột. "Tôi vừa có máy" mở danh sách máy ngay trong thẻ. */
export function LandingNeeds() {
  const [picking, setPicking] = useState(false);
  const panel = useId();
  const toggle = () => {
    if (!picking) track({ e: "need", h: "own" });
    setPicking(!picking);
  };
  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator md:grid md:grid-cols-3 md:divide-y-0">
      <Link href={N.buy.href} onClick={() => track({ e: "need", h: "buy" })} className={row}><Face photo={N.buy.photo} title={N.buy.title} /></Link>
      <button type="button" aria-expanded={picking} aria-controls={panel} onClick={toggle} className={`${row} md:border-x md:border-separator`}>
        <Face photo={N.own.photo} title={N.own.title} open={picking} />
      </button>
      <div id={panel} hidden={!picking} className="p-4 md:order-last md:col-span-3 md:border-t md:border-separator">
        <h3 className="text-callout font-semibold text-label">{N.own.pick}</h3>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {sonyBodies.map((b) => (
            <li key={b.slug} className="grid">
              <Link href={menuHref(b.slug)!} onClick={() => ownGear([{ cat: "body", id: b.slug }])} className={chip}>{b.name}</Link>
            </li>
          ))}
          <li className="grid"><Link href={N.own.other.href} className={chip}>{N.own.other.title}</Link></li>
        </ul>
      </div>
      <Link href={N.color.href} onClick={() => track({ e: "need", h: "color" })} className={row}><Face photo={N.color.photo} title={N.color.title} /></Link>
    </div>
  );
}

function Face({ photo, title, open }: { photo: string; title: string; open?: boolean }) {
  return (
    <>
      <Image src={photo} alt="" width={640} height={427} unoptimized className="aspect-[3/2] w-28 flex-shrink-0 rounded-badge bg-fill-strong object-cover md:w-full md:rounded-none" />
      <span className="flex min-w-0 flex-1 items-center gap-2 md:min-h-14 md:px-4 md:py-3">
        <span className="flex-1 text-callout font-semibold text-label">{title}</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={`flex-shrink-0 text-tertiary transition-transform duration-short ease-ios ${open === undefined ? "" : open ? "-rotate-90" : "rotate-90"}`}>
          <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </>
  );
}
