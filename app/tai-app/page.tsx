import type { Metadata } from "next";
import { headers } from "next/headers";
import { Suspense } from "react";
import release from "@/data/app-release.json" with { type: "json" };
import { appDownload as t } from "@/app/content";
import { SITE_URL } from "@/lib/site";
import AppDownload from "@/app/components/AppDownload";

export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: new URL("/tai-app", SITE_URL).href },
};

/** Trang mà mã QR trỏ tới. iPhone/iPad (hoặc ?os=ios) thấy nút mở bản beta trước; Android thấy nút tải APK to trước; các máy khác thấy thẻ tải như thường. */
export default function TaiAppPage({ searchParams }: { searchParams: Promise<{ os?: string | string[] }> }) {
  return (
    <main className="mx-auto max-w-page px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-display font-light">{t.title}</h1>
      <p className="mt-3 max-w-2xl text-body text-secondary text-pretty">{t.lead}</p>
      <Suspense fallback={<AppDownload />}>
        <Downloads searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Downloads({ searchParams }: { searchParams: Promise<{ os?: string | string[] }> }) {
  const { os } = await searchParams;
  const ua = (await headers()).get("user-agent") ?? "";
  if (os === "ios" || /iPhone|iPad|iPod/i.test(ua)) {
    return (
      <>
        <section className="mt-8 flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:p-6">
          <a href={release.ios.url} className="inline-flex min-h-14 w-full items-center justify-center rounded-control bg-accent px-6 text-body font-semibold text-on-accent hover:bg-accent/90">
            {t.ios.cta}
          </a>
          <ol className="list-decimal pl-5 text-subhead">
            {t.ios.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        <AppDownload />
      </>
    );
  }
  if (!/android/i.test(ua)) return <AppDownload />;
  const a = release.android;
  return (
    <>
      <section className="mt-8 flex flex-col gap-3 rounded-card bg-card p-5 shadow-card sm:p-6">
        <a href={a.file} download className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-control bg-accent px-6 text-body font-semibold text-on-accent hover:bg-accent/90">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 3v10m0 0l-4-4m4 4l4-4M4 17h12" />
          </svg>
          {t.android.cta}
        </a>
        <p className="text-footnote text-secondary">
          {t.android.version} {a.version} · {t.android.minSdk}
        </p>
      </section>
      <AppDownload />
    </>
  );
}
