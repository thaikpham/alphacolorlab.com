import { gallery as T } from "@/app/content";
import type { PublicPhoto } from "@/lib/gallery/publicPhoto";
import { flashFired, formatAperture, formatBias, formatExposure, formatFocal } from "@/lib/gallery/exif";

/** "2026-12-05T09:30:12+07:00" → "05/12/2026 09:30" (giờ máy, không đổi múi). */
export function formatTaken(iso: string | null): string | null {
  const m = iso?.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]} ${m[4]}:${m[5]}` : null;
}

/** Thông số chụp của một ảnh, mỗi dòng một thông số; thông số máy không ghi thì bỏ. */
export function ExifList({ photo }: { photo: PublicPhoto }) {
  const e = photo.exif;
  const fired = flashFired(e);
  const rows: [string, string | null][] = [
    [T.exif.camera, photo.camera],
    [T.exif.lens, photo.lens],
    [T.exif.focal, e?.focalLength ? `${formatFocal(e.focalLength)}${e.focalLength35 && Math.round(e.focalLength35) !== Math.round(e.focalLength) ? ` (${formatFocal(e.focalLength35)} FF)` : ""}` : null],
    [T.exif.aperture, formatAperture(e?.fNumber ?? null)],
    [T.exif.shutter, formatExposure(e?.exposureTime ?? null)],
    [T.exif.iso, e?.iso ? String(e.iso) : null],
    [T.exif.bias, formatBias(e?.exposureBias ?? null)],
    [T.exif.flash, fired === null ? null : fired ? T.exif.flashFired : T.exif.flashOff],
    [T.exif.program, e?.exposureProgram ? (T.exif.programs[e.exposureProgram] ?? null) : null],
    [T.exif.takenAt, formatTaken(photo.takenAt)],
    [T.exif.size, `${photo.width} × ${photo.height}`],
    [T.exif.software, e?.software ?? null],
  ];
  return (
    <dl className="rounded-card bg-card shadow-card divide-y divide-separator">
      {rows
        .filter((r): r is [string, string] => !!r[1])
        .map(([k, v]) => (
          <div key={k} className="flex min-h-11 items-center justify-between gap-4 px-4 py-2">
            <dt className="shrink-0 text-subhead text-secondary">{k}</dt>
            <dd className="min-w-0 text-right text-subhead font-semibold text-label">{v}</dd>
          </div>
        ))}
    </dl>
  );
}

/** Nhãn cờ cảnh báo (nền warning-fill), không có cờ thì không hiện gì. */
export function FlagBadges({ flags }: { flags: string[] }) {
  if (flags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {flags.map((f) => (
        <li key={f} className="rounded-badge bg-warning-fill px-2 py-0.5 text-footnote font-semibold text-warning">
          {T.flags[f] ?? f}
        </li>
      ))}
    </ul>
  );
}
