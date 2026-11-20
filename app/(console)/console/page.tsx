import type { Metadata } from "next";
import { appInfo, consoleApp as t } from "@/app/content";
import AppDownloadCompact from "@/app/components/AppDownloadCompact";
import PhoneFrame from "@/app/components/PhoneFrame";
import { ConsoleLauncher } from "@/app/components/AppNav";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: t.title,
  description: appInfo.description,
  alternates: { canonical: `${SITE_URL}/console` },
};

// Không có "/" cuối và không trỏ index.html: next.config.ts viết lại /console-app về index.html
const APP = "/console-app";

/** Ứng dụng (bản web, public/console-app/) chạy trong iframe cùng gốc để File System Access API dùng được. Toàn màn hình, không thanh trên, không avatar (không đăng nhập; cài đặt nằm trong app, nút bánh răng ở header); launcher nổi góc trên trái (ConsoleLauncher): từ md, khung điện thoại bên trái và tải app bên phải, nhóm căn giữa rộng tối đa max-w-article; dưới md, khung đủ bề ngang và tải app nằm dưới. */
export default function ConsolePage() {
  return (
    <div className="px-4 sm:px-6 md:px-8 lg:px-12">
      <ConsoleLauncher />
      {/* Điện thoại luôn ở chính giữa cửa sổ: từ md lưới 3 cột 1fr | khung | 1fr (hai cột bên bằng nhau), căn giữa dọc theo min-h-dvh.
       * Lưới phủ cả cửa sổ nên không nhận chuột (con trực tiếp nhận lại), để launcher z-0 bên dưới bấm được. */}
      <div className="pointer-events-none relative z-10 flex *:pointer-events-auto min-h-dvh flex-col items-center justify-center gap-8 py-3 md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-12">
        <h1 className="sr-only">{t.title}</h1>
        <div aria-hidden="true" className="hidden md:block" />
        <PhoneFrame>
          <iframe src={APP} title={t.frameTitle} allow="clipboard-write" className="absolute inset-0 size-full border-0" />
        </PhoneFrame>
        <div className="flex w-full max-w-sm flex-col gap-5 md:justify-self-start">
          <AppDownloadCompact />
        </div>
      </div>
    </div>
  );
}
