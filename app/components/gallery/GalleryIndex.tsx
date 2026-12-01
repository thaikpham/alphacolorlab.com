"use client";

import Link from "next/link";
import { useSelectedLayoutSegments } from "next/navigation";
import { gallery as T } from "@/app/content";

export type IndexData = {
  total: number;
  projects: { slug: string; name: string; count: number }[];
  cameras: { name: string; count: number }[];
};

const rowCls = (on: boolean) =>
  `press press-card flex min-h-11 items-center justify-between gap-2 px-4 py-3 transition-colors duration-micro ease-ios hover:bg-fill active:bg-fill-strong ${on ? "bg-fill" : ""}`;

function Row({ href, label, count, on }: { href: string; label: string; count: number; on: boolean }) {
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className={rowCls(on)}>
      <span className="min-w-0 truncate text-subhead font-semibold text-label">{label}</span>
      <span className="shrink-0 text-footnote text-secondary">{T.photoCount(count)}</span>
    </Link>
  );
}

/** Cột index của Gallery: tất cả ảnh, dự án (folder), mẫu máy (nhóm theo EXIF Model). */
export function GalleryIndex({ data }: { data: IndexData }) {
  const seg = useSelectedLayoutSegments();
  const camera = seg[0] === "may" && seg[1] ? decodeURIComponent(seg[1]) : null;
  const project = seg[0] && seg[0] !== "may" && seg[0] !== "tat-ca" ? seg[0] : null;
  return (
    <div className="space-y-6">
      <div className="rounded-card bg-card shadow-card overflow-hidden">
        {/* /gallery/tat-ca: trên điện thoại /gallery chỉ có index, nên "Tất cả ảnh" phải là một trang chi tiết riêng */}
        <Row href="/gallery/tat-ca" label={T.all} count={data.total} on={seg.length === 0 || seg[0] === "tat-ca"} />
      </div>
      {data.projects.length > 0 && (
        <section>
          <h2 className="mb-2 px-4 text-footnote text-secondary">{T.projects}</h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {data.projects.map((p) => (
              <Row key={p.slug} href={`/gallery/${p.slug}`} label={p.name} count={p.count} on={project === p.slug} />
            ))}
          </div>
        </section>
      )}
      {data.cameras.length > 0 && (
        <section>
          <h2 className="mb-2 px-4 text-footnote text-secondary">{T.cameras}</h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {data.cameras.map((c) => (
              <Row key={c.name} href={`/gallery/may/${encodeURIComponent(c.name)}`} label={c.name} count={c.count} on={camera === c.name} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
