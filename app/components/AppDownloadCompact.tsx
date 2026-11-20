import { existsSync } from "node:fs";
import { join } from "node:path";
import release from "@/data/app-release.json" with { type: "json" };
import { consoleApp as t } from "@/app/content";

// Server component: số liệu đọc lúc build. iOS chỉ có bản beta khi status là web-beta; pending thì chỉ hiện trạng thái.
const ios = release.ios as { status: string; url?: string };
const iosUrl = ios.status === "web-beta" ? ios.url : undefined;
const hasIosQr = iosUrl !== undefined && existsSync(join(process.cwd(), "public/qr/ios.svg"));
const sizeMb = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(release.android.size / 1048576);

// Glyph một màu, theo currentColor; không dùng icon library.
function AndroidGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 9.5a5.5 5.5 0 0 1 11 0v7.5a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 6.5 17z" />
      <path d="M9.1 4.9 7.6 2.9M14.9 4.9l1.5-2M9.5 18.5V21M14.5 18.5V21M3.5 11.5v4M20.5 11.5v4" />
      <circle cx="9.5" cy="7.5" r=".75" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="7.5" r=".75" fill="currentColor" stroke="none" />
    </svg>
  );
}

function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="currentColor">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  );
}

const ROW = "flex items-center gap-4 rounded-card bg-card p-4 shadow-card";
const LOGO = "flex size-12 shrink-0 items-center justify-center rounded-control bg-fill text-label";

/** Tải app gọn cho /console: hai hàng (Android, iOS), mỗi hàng logo, tên, một nút chính và QR nhỏ. Android là nút cam; iOS là nút xám vì mỗi màn chỉ một nút cam. */
export default function AppDownloadCompact() {
  return (
    <section aria-labelledby="console-download" className="flex flex-col gap-3">
      <h2 id="console-download" className="text-title3 font-medium">{t.download.title}</h2>
      <div className={ROW}>
        <span className={LOGO}><AndroidGlyph /></span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div>
            <h3 className="text-callout font-semibold">{t.download.androidName}</h3>
            <p className="text-footnote text-secondary">{t.download.version} {release.android.version} · <span className="whitespace-nowrap">{sizeMb} MB</span></p>
          </div>
          <a href={release.android.file} download className="inline-flex min-h-11 items-center rounded-control bg-accent px-4 text-subhead font-semibold text-on-accent">
            {t.download.androidCta}
          </a>
        </div>
        <img src="/qr/android.svg" alt={t.download.androidQrAlt} width={96} height={96} className="size-24 shrink-0" />
      </div>
      <div className={ROW}>
        <span className={LOGO}><AppleGlyph /></span>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-callout font-semibold">{t.download.iosName}</h3>
            {iosUrl && <span className="rounded-badge bg-fill px-2 py-1 text-footnote font-medium text-label">{t.download.iosLabel}</span>}
          </div>
          {iosUrl ? (
            <a href={iosUrl} className="inline-flex min-h-11 items-center rounded-control bg-fill px-4 text-subhead font-semibold text-label hover:bg-fill-strong">
              {t.download.iosCta}
            </a>
          ) : (
            <p className="text-footnote text-secondary">{t.download.iosPending}</p>
          )}
        </div>
        {hasIosQr && <img src="/qr/ios.svg" alt={t.download.iosQrAlt} width={96} height={96} className="size-24 shrink-0" />}
      </div>
    </section>
  );
}
