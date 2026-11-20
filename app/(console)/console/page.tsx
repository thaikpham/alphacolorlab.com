import type { Metadata } from "next";
import { appInfo, consoleApp as t } from "@/app/content";
import AppDownloadCompact from "@/app/components/AppDownloadCompact";
import PhoneFrame from "@/app/components/PhoneFrame";
import { ConsoleCorners } from "@/app/components/AppNav";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: t.title,
  description: appInfo.description,
  alternates: { canonical: `${SITE_URL}/console` },
};

// Không có "/" cuối và không trỏ index.html: next.config.ts viết lại /console-app về index.html
const APP = "/console-app";

/** Ứng dụng (bản web, public/console-app/) chạy trong iframe cùng gốc để File System Access API dùng được. Toàn màn hình, không thanh trên (launcher và avatar nổi trên nền, ConsoleCorners): từ md, khung điện thoại bên trái và tải app bên phải, nhóm căn giữa rộng tối đa max-w-article; dưới md, khung đủ bề ngang và tải app nằm dưới. */
export default function ConsolePage() {
  return (
    <div className="px-4 pt-3 pb-8 sm:px-6 md:px-8 md:pb-3 lg:px-12">
      <ConsoleCorners />
      <div className="relative z-10 mx-auto flex w-full max-w-article flex-col gap-8 md:grid md:grid-cols-2 md:items-center">
        <h1 className="sr-only">{t.title}</h1>
        <PhoneFrame>
          <iframe src={APP} title={t.frameTitle} allow="clipboard-write" className="absolute inset-0 size-full border-0" />
        </PhoneFrame>
        <div className="mx-auto flex w-full max-w-sm flex-col gap-5">
          <AppDownloadCompact />
        </div>
      </div>
    </div>
  );
}
