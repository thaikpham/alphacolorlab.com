"use client";

import { useEffect, useState } from "react";
import { community } from "@/app/content";
import { shareLinks } from "@/lib/share";
import { InfoTip } from "./InfoTip";

const s = community.share;
const tinted = "inline-flex h-11 items-center rounded-full bg-accent/10 px-4 text-subhead font-semibold text-accent-text transition duration-micro ease-ios hover:bg-accent/15";

/** Share bar at the end of a product, recipe, blog post, learning path or knowledge note. No account, no comments. */
export function ShareSection({ title }: { title: string }) {
  return (
    <section className="mt-12">
      <ShareBar title={title} />
    </section>
  );
}

export function ShareBar({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setUrl(location.origin + location.pathname);
    setCanShare(typeof navigator.share === "function");
  }, []);
  const links = shareLinks(url, title);
  return (
    <div>
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{s.title}</h2>
        <InfoTip entry={{ term: s.title, lines: [{ t: s.hint }] }} />
      </div>
      <div className="flex flex-wrap gap-2">
        {canShare && (
          <button type="button" className={tinted} onClick={() => navigator.share({ title, url }).catch(() => {})}>
            {s.native}
          </button>
        )}
        <a className={tinted} href={links.facebook} target="_blank" rel="noopener noreferrer">{s.facebook}</a>
        <a className={tinted} href={links.threads} target="_blank" rel="noopener noreferrer">{s.threads}</a>
        <button
          type="button"
          className={tinted}
          onClick={() => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}
        >
          <span aria-live="polite">{copied ? s.copied : s.copy}</span>
        </button>
      </div>
    </div>
  );
}
