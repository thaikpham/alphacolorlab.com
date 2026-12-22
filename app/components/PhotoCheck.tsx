"use client";

import { useEffect, useId, useState, type ChangeEvent } from "react";
import { blog } from "@/app/content";
import { formatAperture, formatExposure, readExif, type Exif } from "@/lib/exif";
import { evaluate, tonesOf, type Practice, type Result, type Tones } from "@/lib/practice";
import { InfoTip } from "./InfoTip";

const P = blog.practice;
/** Thông số nằm ở đầu file; .ARW có thể để chúng sau ảnh xem trước nhỏ. */
const HEAD = 1024 * 1024;
const SAMPLE = 480;

type Photo = { name: string; url?: string; exif: Exif | null; tones: Tones | null };

/** Độ sáng của ảnh, đo trên bản thu nhỏ vẽ vào canvas. Trình duyệt không mở được (RAW, HEIF) thì null. */
async function measure(file: File): Promise<Tones | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, SAMPLE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return tonesOf(ctx.getImageData(0, 0, canvas.width, canvas.height).data);
  } catch {
    return null;
  }
}

function Mark({ state }: { state: Result["state"] }) {
  const tone = state === "ok" ? "bg-success-fill text-success" : state === "no" ? "bg-danger-fill text-danger" : "bg-fill text-secondary";
  return (
    <span className={`grid size-7 flex-shrink-0 place-items-center rounded-full ${tone}`}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d={state === "ok" ? "M3.5 8.5l3 3 6-7" : state === "no" ? "M4.5 4.5l7 7M11.5 4.5l-7 7" : "M4.5 8h7"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** Phần Thực hành của một bài: người học chọn một ảnh mình chụp, trang đọc thông số trong file và đo độ sáng ngay trên máy, rồi chấm theo tiêu chí của bài.
 * Ảnh không gửi đi đâu và không lưu lại; kết quả mất khi rời trang. Không bắt buộc để được tính là đã học. */
export function PhotoCheck({ practice }: { practice: Practice }) {
  const id = useId();
  const [photo, setPhoto] = useState<Photo>();
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (photo?.url) URL.revokeObjectURL(photo.url); }, [photo]);

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    const [head, tones] = await Promise.all([file.slice(0, HEAD).arrayBuffer().catch(() => new ArrayBuffer(0)), measure(file)]);
    setPhoto({ name: file.name, exif: readExif(new Uint8Array(head)), tones, ...(tones && { url: URL.createObjectURL(file) }) });
    setBusy(false);
    input.value = ""; // chọn lại đúng file đó vẫn chấm lại
  };

  const exif = photo?.exif;
  const results = exif ? practice.checks.map((c) => ({ c, r: evaluate(c, exif, photo.tones, P) })) : [];
  const failed = results.filter(({ r }) => r.state === "no").length;
  const unknown = results.filter(({ r }) => r.state === "unknown").length;
  const summary = exif && [exif.model, formatExposure(exif.exposureTime), formatAperture(exif.fNumber), exif.iso && `ISO ${exif.iso}`].filter(Boolean).join(" · ");

  return (
    <section className="mb-12">
      <div className="mb-3 flex items-center gap-1.5">
        <h2 className="text-title3 font-medium">{P.title}</h2>
        <InfoTip entry={P.tip} />
      </div>
      <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
        <div className="space-y-4 px-4 py-4">
          <p className="text-callout text-label text-pretty">{practice.task}</p>
          <div>
            <input id={id} type="file" accept="image/jpeg,.jpg,.jpeg,.arw" disabled={busy} onChange={pick} className="peer sr-only" />
            <label
              htmlFor={id}
              className="press inline-flex h-11 cursor-pointer items-center rounded-full bg-fill px-5 text-subhead font-semibold text-label hover:bg-fill-strong peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
            >
              {busy ? P.reading : photo ? P.again : P.pick}
            </label>
          </div>
        </div>
        {photo && (
          <div className="px-4 py-4" aria-live="polite">
            {/* eslint-disable-next-line @next/next/no-img-element -- ảnh của người học, chỉ có trong bộ nhớ trình duyệt */}
            {photo.url && <img src={photo.url} alt={P.photoAlt} className="mb-3 max-h-80 max-w-full rounded-control" />}
            {exif ? (
              <>
                <p className="text-footnote text-secondary tabular-nums">{summary}</p>
                <p className="mt-1 text-callout font-semibold text-label">{failed ? P.failed(failed) : unknown ? P.partly(unknown) : P.passed}</p>
              </>
            ) : (
              <p className="text-callout text-label text-pretty">{P.noExif}</p>
            )}
          </div>
        )}
        {results.length > 0 && (
          <ul className="divide-y divide-separator">
            {results.map(({ c, r }) => (
              <li key={c.label} className="flex items-start gap-3 px-4 py-3">
                <Mark state={r.state} />
                <span className="min-w-0 flex-1 pt-0.5">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-callout text-label">{c.label}</span>
                    {r.value && <span className="text-footnote text-secondary tabular-nums">{r.value}</span>}
                    <span className="sr-only">{P.states[r.state]}</span>
                  </span>
                  {r.state !== "ok" && <span className="mt-1 block text-subhead text-secondary text-pretty">{r.state === "no" ? c.fix : P.states.unknown}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
