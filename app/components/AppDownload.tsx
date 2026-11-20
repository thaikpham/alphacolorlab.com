import { readFileSync } from "node:fs";
import { join } from "node:path";
import release from "@/data/app-release.json" with { type: "json" };
import { appDownload as t } from "@/app/content";

// Server component: QR và số liệu đọc lúc build, không vào bundle client.
const qrSvg = readFileSync(join(process.cwd(), "public/qr/android.svg"), "utf8");
const iosQrSvg = readFileSync(join(process.cwd(), "public/qr/ios.svg"), "utf8");
const sizeMb = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(release.android.size / 1048576);

/** Hai thẻ tải app: Android (QR, phiên bản, file APK) và iOS (QR, bản beta trên web, 3 bước, link tới release.ios.url) */
export default function AppDownload() {
  const a = release.android;
  const rows = [
    [t.android.version, a.version],
    [t.android.size, `${sizeMb} MB`],
    [t.android.requires, t.android.minSdk],
  ];
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <article aria-labelledby="app-android" className="flex flex-col gap-5 rounded-card bg-card p-5 shadow-card sm:p-6">
        <h2 id="app-android" className="text-title3 font-medium">{t.android.name}</h2>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div role="img" aria-label={t.android.qrAlt} className="size-44 shrink-0 leading-none" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          <div className="flex w-full min-w-0 flex-col gap-4">
            <dl className="grid gap-2 text-subhead">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-t border-separator pt-2">
                  <dt className="text-secondary">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <a href={a.file} download className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-fill px-5 text-callout font-semibold text-label hover:bg-fill-strong">
              {t.android.cta}
            </a>
            <p className="text-footnote text-secondary">{t.android.sideload}</p>
            <p className="break-all text-footnote text-secondary">
              {t.android.sha256} {a.sha256}
            </p>
            <p className="text-footnote text-secondary">{t.android.qrHint}</p>
          </div>
        </div>
      </article>
      <article aria-labelledby="app-ios" className="flex flex-col gap-5 rounded-card bg-card p-5 shadow-card sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="app-ios" className="text-title3 font-medium">{t.ios.name}</h2>
          <span className="rounded-badge bg-fill px-2 py-1 text-footnote font-medium text-label">{t.ios.label}</span>
        </div>
        <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
          <div role="img" aria-label={t.ios.qrAlt} className="size-44 shrink-0 leading-none" dangerouslySetInnerHTML={{ __html: iosQrSvg }} />
          <div className="flex w-full min-w-0 flex-col gap-4">
            <ol className="list-decimal pl-5 text-subhead">
              {t.ios.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            <a href={release.ios.url} className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-fill px-5 text-callout font-semibold text-label hover:bg-fill-strong">
              {t.ios.cta}
            </a>
            <p className="text-footnote text-secondary">{t.ios.appStoreNote}</p>
            <ul className="list-disc pl-5 text-footnote text-secondary">
              {t.ios.limits.map((limit) => (
                <li key={limit}>{limit}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </div>
  );
}
