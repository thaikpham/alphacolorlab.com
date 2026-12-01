import { Suspense } from "react";
import type { Metadata } from "next";
import { gallery } from "@/app/content";
import { getProject, listContestants, listProjectPhotos } from "@/lib/gallery/db";
import { isJudge } from "@/lib/gallery/secret";
import { publicPhoto, type PublicPhoto } from "@/lib/gallery/publicPhoto";
import { pageCls } from "@/app/components/gallery/GalleryPages";
import { FlagBadges, formatTaken } from "@/app/components/gallery/ExifList";
import { formatAperture, formatExposure, formatFocal } from "@/lib/gallery/exif";
import { InfoTip } from "@/app/components/InfoTip";

const T = gallery.judge;

export const instant = false;
export const metadata: Metadata = { title: gallery.title, robots: { index: false, follow: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ k?: string }> };

function hoursLeft(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((Date.parse(iso) - Date.now()) / 3600_000);
}

function Cell({ label, photo, judgeKey }: { label: string; photo: (PublicPhoto & { expires: string | null }) | undefined; judgeKey: string }) {
  if (!photo) {
    return (
      <div className="rounded-control bg-fill p-3">
        <p className="text-footnote font-semibold text-label">{label}</p>
        <p className="mt-1 text-footnote text-secondary">{T.missing}</p>
      </div>
    );
  }
  const left = hoursLeft(photo.expires);
  const e = photo.exif;
  return (
    <div className="space-y-1.5">
      <a href={photo.src} target="_blank" rel="noreferrer" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo.src} width={photo.width} height={photo.height} loading="lazy" alt={label} className="block h-auto w-full rounded-control bg-fill" />
      </a>
      <p className="text-footnote font-semibold text-label">{label}</p>
      <p className="text-footnote text-secondary">
        {[photo.camera, formatFocal(e?.focalLength ?? null), formatAperture(e?.fNumber ?? null), formatExposure(e?.exposureTime ?? null), e?.iso ? `ISO ${e.iso}` : null, formatTaken(photo.takenAt)].filter(Boolean).join(" · ")}
      </p>
      <FlagBadges flags={photo.flags} />
      {left !== null && left > 0 ? (
        <a href={`/gallery/goc/${photo.id}?k=${encodeURIComponent(judgeKey)}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-footnote font-semibold text-accent-text underline underline-offset-4">
          {T.originalLeft(left)}
        </a>
      ) : (
        <p className="text-footnote text-secondary">{T.originalGone}</p>
      )}
    </div>
  );
}

async function Board({ params, searchParams }: Props) {
  const [{ slug }, { k }] = await Promise.all([params, searchParams]);
  const project = isJudge(k) ? await getProject(slug) : null;
  if (!project || !k) return <p className="text-body text-secondary">{T.denied}</p>;
  const [contestants, rows] = await Promise.all([listContestants(project.id), listProjectPhotos(project.id)]);
  const photos = rows.map((r) => ({ ...publicPhoto(r), contestantId: r.contestant_id, expires: r.original_expires_at }));
  const slots = project.situations ?? [];
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2">
        <h1 className="text-title font-semibold">{T.title(project.name)}</h1>
        <InfoTip entry={gallery.flagHelp} />
      </div>
      <p className="text-callout text-label">{T.contestants(contestants.length)}</p>
      {contestants.map((c) => {
        const mine = photos.filter((p) => p.contestantId === c.id);
        return (
          <section key={c.id} className="rounded-card bg-card p-4 shadow-card sm:p-5">
            <h2 className="text-title3 font-medium">{c.full_name}</h2>
            {c.store && <p className="text-subhead text-secondary">{c.store}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {slots.length > 0
                ? slots.map((s) => <Cell key={s.code} label={`${s.code} · ${s.label}`} photo={mine.find((p) => p.situation === s.code)} judgeKey={k} />)
                : mine.map((p, i) => <Cell key={p.id} label={`${i + 1}`} photo={p} judgeKey={k} />)}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** Trang chấm cho giám khảo: mọi thí sinh, ảnh từng ô, cờ cảnh báo, link file gốc (còn trong 3 ngày). Vào bằng ?k=GALLERY_JUDGE_KEY. */
export default function JudgePage(props: Props) {
  return (
    <div className={pageCls}>
      <Suspense>
        <Board {...props} />
      </Suspense>
    </div>
  );
}
