import { notFound } from "next/navigation";
import { course } from "@/lib/blog";
import { BackLink } from "@/app/components/BackLink";
import { LinkRow } from "@/app/components/LinkRow";
import { ChapterTest } from "@/app/components/ChapterTest";
import { PathSteps } from "@/app/components/PathSteps";
import { ShareSection } from "@/app/components/ShareBar";
import { blog, seo } from "@/app/content";
import { JsonLdScript } from "@/app/components/JsonLdScript";
import { breadcrumbLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/site";

const C = blog.course;

// Mọi chặng đã mở; chặng nháp chỉ hiện khi chạy dev (course() lọc theo isPublished)
export async function generateStaticParams() {
  const chapters = course();
  return chapters.length ? chapters.map((c) => ({ slug: c.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const c = course().find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `${C.chapter(c.n, c.title)}${seo.blogSuffix}`,
    description: c.lead,
    alternates: { canonical: `${SITE_URL}${c.href}` },
  };
}

// Blocking route: notFound() runs before the response starts, so a missing chapter keeps its 404 status.
export const instant = false;

/** Trang một chặng: ba điều làm được sau chặng, bài học chính (đánh số, tiến độ), bài kiểm cuối chặng, Đọc thêm, Thuật ngữ, rồi chặng trước và chặng tiếp. */
export default async function ChapterPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const chapters = course();
  const c = chapters.find((x) => x.slug === slug);
  if (!c) notFound();
  const prev = chapters[c.n - 2];
  const next = chapters[c.n];

  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>
        <h1 className="text-title font-normal mb-3 mt-4">{C.chapter(c.n, c.title)}</h1>
        <p className="text-body text-secondary max-w-article mb-8">{c.lead}</p>

        <div className="max-w-article space-y-10">
          <section>
            <h2 className="mb-3 text-title3 font-medium">{C.goals}</h2>
            <ul className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
              {c.goals.map((g) => (
                <li key={g} className="px-4 py-3 text-callout text-label text-pretty">{g}</li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="mb-3 text-title3 font-medium">{C.lessons}</h2>
            <PathSteps steps={c.lessons} />
          </section>
          <ChapterTest key={c.href} href={c.href} lessons={c.lessons.map((l) => l.href)} />
          {c.more.length > 0 && (
            <section>
              <h2 className="mb-3 text-title3 font-medium">{C.more}</h2>
              <PathSteps steps={c.more} numbered={false} />
            </section>
          )}
          {c.terms.length > 0 && (
            <section>
              <h2 className="mb-3 text-title3 font-medium">{C.terms}</h2>
              <PathSteps steps={c.terms} numbered={false} />
            </section>
          )}
          {(prev || next) && (
            <div className="overflow-hidden rounded-card bg-card shadow-card divide-y divide-separator">
              {prev && <LinkRow href={prev.href} title={C.chapter(prev.n, prev.title)} detail={C.prev} />}
              {next && <LinkRow href={next.href} title={C.chapter(next.n, next.title)} detail={C.next} />}
            </div>
          )}
        </div>

        <JsonLdScript schema={breadcrumbLd([blog.list.title, "/blog"], [C.chapter(c.n, c.title), c.href])} />
        <ShareSection title={C.chapter(c.n, c.title)} />
      </div>
    </div>
  );
}
