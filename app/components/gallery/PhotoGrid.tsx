"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gallery as T } from "@/app/content";
import type { PublicPhoto } from "@/lib/gallery/publicPhoto";
import { animatedClose, openDialog } from "@/lib/dialogClose";
import { formatAperture, formatExposure, formatFocal } from "@/lib/gallery/exif";
import { Segmented } from "../Segmented";
import { ExifList, FlagBadges } from "./ExifList";

type Sort = "newest" | "camera";

/** Dòng thông số ngắn dưới ảnh: 16 mm · f/4 · 1/125 · ISO 800 */
const shortExif = (p: PublicPhoto) =>
  [formatFocal(p.exif?.focalLength ?? null), formatAperture(p.exif?.fNumber ?? null), formatExposure(p.exif?.exposureTime ?? null), p.exif?.iso ? `ISO ${p.exif.iso}` : null]
    .filter(Boolean)
    .join(" · ");

/**
 * Lưới ảnh giữ đúng tỉ lệ gốc (cột kiểu masonry), bấm ảnh mở hộp xem lớn kèm EXIF, mũi tên trái phải đổi ảnh.
 * `sortable`: segmented Mới nhất / Theo máy (nhóm theo EXIF Model). `showFlags`: hiện cờ cảnh báo (trang chấm).
 */
export function PhotoGrid({ photos, sortable = true, showFlags = false }: { photos: PublicPhoto[]; sortable?: boolean; showFlags?: boolean }) {
  const [sort, setSort] = useState<Sort>("newest");
  const [open, setOpen] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const groups = useMemo(() => {
    if (sort === "newest") return [{ name: null as string | null, items: photos }];
    const map = new Map<string, PublicPhoto[]>();
    for (const p of photos) {
      const k = p.camera ?? T.unknownCamera;
      map.set(k, [...(map.get(k) ?? []), p]);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, items]) => ({ name, items }));
  }, [photos, sort]);
  // Thứ tự đang hiện, để nút trước/sau đi đúng theo lưới
  const order = useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const current = open === null ? null : order[open];

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : Math.min(order.length - 1, i + 1)));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : Math.max(0, i - 1)));
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open, order.length]);

  const show = (p: PublicPhoto) => {
    setOpen(order.indexOf(p));
    openDialog(dialog.current);
  };

  if (photos.length === 0) return <p className="text-body text-secondary">{T.empty}</p>;

  return (
    <div className="space-y-6">
      {sortable && (
        <Segmented
          label={T.sort.label}
          value={sort}
          onChange={setSort}
          className="max-w-xs"
          optionClass="h-9 text-subhead"
          options={[
            { value: "newest", label: T.sort.newest },
            { value: "camera", label: T.sort.camera },
          ]}
        />
      )}
      {groups.map((g) => (
        <section key={g.name ?? "all"} aria-label={g.name ?? undefined}>
          {g.name && <h2 className="mb-3 px-1 text-title3 font-medium">{g.name}</h2>}
          <ul className="columns-2 gap-3 sm:columns-3 xl:columns-4">
            {g.items.map((p) => (
              <li key={p.id} className="mb-3 break-inside-avoid">
                <button type="button" onClick={() => show(p)} className="press press-card block w-full text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element -- ảnh đã nén sẵn 1920px trên R2, không qua /_next/image */}
                  <img src={p.src} width={p.width} height={p.height} loading="lazy" decoding="async" alt={[p.camera, p.author].filter(Boolean).join(" · ")} className="block h-auto w-full rounded-control bg-fill" />
                  <span className="mt-1.5 block truncate px-1 text-footnote font-semibold text-label">{p.situation ? `${p.situation} · ` : ""}{p.camera ?? T.unknownCamera}</span>
                  <span className="block truncate px-1 text-footnote text-secondary">{shortExif(p) || p.author}</span>
                  {showFlags && p.flags.length > 0 && (
                    <span className="mt-1 block px-1">
                      <FlagBadges flags={p.flags} />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <dialog
        ref={dialog}
        aria-label={T.viewer.exif}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && animatedClose(dialog.current)}
        onCancel={(e) => {
          e.preventDefault();
          animatedClose(dialog.current);
        }}
        className="dialog-sheet m-auto h-fit max-h-dvh w-full max-w-article-page overflow-y-auto rounded-card bg-bg p-4 text-label shadow-card sm:p-6"
      >
        {current && (
          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_20rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} width={current.width} height={current.height} alt={[current.camera, current.author].filter(Boolean).join(" · ")} className="mx-auto block h-auto max-h-split w-auto max-w-full rounded-control object-contain" />
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <button type="button" disabled={open === 0} onClick={() => setOpen((i) => (i === null ? i : i - 1))} aria-label={T.viewer.prev} className="inline-grid size-11 place-items-center rounded-full bg-fill text-label transition-colors duration-micro ease-ios hover:bg-fill-strong disabled:opacity-40">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 4l-4 4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button type="button" disabled={open === order.length - 1} onClick={() => setOpen((i) => (i === null ? i : i + 1))} aria-label={T.viewer.next} className="inline-grid size-11 place-items-center rounded-full bg-fill text-label transition-colors duration-micro ease-ios hover:bg-fill-strong disabled:opacity-40">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
                <button type="button" onClick={() => animatedClose(dialog.current)} className="ml-auto inline-flex h-11 items-center rounded-full bg-fill px-5 text-subhead font-semibold text-label transition-colors duration-micro ease-ios hover:bg-fill-strong">
                  {T.viewer.close}
                </button>
              </div>
              {(current.author || current.project) && (
                <p className="text-subhead text-label">
                  {current.author && T.byAuthor(current.author)}
                  {current.project && <span className="block text-footnote text-secondary">{current.project.name}</span>}
                </p>
              )}
              {showFlags && <FlagBadges flags={current.flags} />}
              <ExifList photo={current} />
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
