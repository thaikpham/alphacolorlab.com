import type { Metadata } from "next";
import { appInfo, consoleApp as t } from "@/app/content";
import AppDownloadCompact from "@/app/components/AppDownloadCompact";
import PhoneFrame from "@/app/components/PhoneFrame";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: t.title,
  description: appInfo.description,
  alternates: { canonical: `${SITE_URL}/console` },
};

// Không có "/" cuối và không trỏ index.html: next.config.ts viết lại /console-app về index.html
const APP = "/console-app";

/** Ứng dụng (bản web, public/console-app/) chạy trong iframe cùng gốc để File System Access API dùng được. Toàn màn hình (lib/indexView.ts): từ md, khung điện thoại bên trái và tải app bên phải, nhóm căn giữa rộng tối đa max-w-article; dưới md, khung đủ bề ngang và tải app nằm dưới. */
export default function ConsolePage() {
  return (
    <div className="px-4 pt-4 pb-8 sm:px-6 md:px-8 md:pt-6 lg:px-12">
      <div className="mx-auto flex w-full max-w-article flex-col gap-8 md:grid md:grid-cols-2 md:items-start">
        <h1 className="sr-only">{t.title}</h1>
        <PhoneFrame>
          <div className="relative min-h-0 flex-1 overflow-hidden rounded-badge bg-card max-sm:rounded-none">
            <iframe src={APP} title={t.frameTitle} allow="clipboard-write" className="absolute inset-0 size-full border-0" />
          </div>
        </PhoneFrame>
        <div className="mx-auto flex w-full max-w-sm flex-col gap-5">
          <AppDownloadCompact />
          <a href={APP} className="inline-flex min-h-11 items-center justify-center rounded-control bg-fill px-5 text-callout font-semibold text-label hover:bg-fill-strong">
            {t.openFull}
          </a>
        </div>
      </div>
    </div>
  );
}
