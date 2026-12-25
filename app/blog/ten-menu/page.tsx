import Link from "next/link";
import { blog, seo } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { InfoTip } from "@/app/components/InfoTip";
import { MENU_NAMES_HREF, menuGroups, menuNames, onlyOn, readingTitles } from "@/lib/menuNames";
import { SITE_URL } from "@/lib/site";

const M = blog.menuNames;

export const metadata = {
  title: `${M.title}${seo.blogSuffix}`,
  description: M.description(menuNames().length),
  alternates: { canonical: `${SITE_URL}${MENU_NAMES_HREF}` },
};

/** Tra tên menu Anh–Việt: một trang tĩnh, mỗi nhóm một thẻ, mỗi mục có id để ô tìm kiếm dẫn thẳng tới (lib/menuNames.ts). */
export default function MenuNamesPage() {
  const groups = menuGroups();
  const titles = readingTitles();
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>
        <div className="mb-6 mt-4 flex items-center gap-2">
          <h1 className="text-title font-normal">{M.title}</h1>
          <InfoTip entry={M.tip} />
        </div>
        <div className="max-w-article">
          <nav aria-label={M.groups} className="flex flex-wrap gap-2">
            {groups.map((g) => (
              <a
                key={g.id}
                href={`#${g.id}`}
                className="inline-flex h-11 items-center rounded-full bg-fill px-4 text-subhead font-medium text-label transition-colors duration-micro ease-ios hover:bg-fill-strong"
              >
                {g.title}
              </a>
            ))}
          </nav>
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={g.id}>
              <h2 id={g.id} className="mt-10 mb-3 scroll-mt-20 px-1 text-title3 font-medium">
                {g.title}
              </h2>
              <dl className="rounded-card bg-card shadow-card divide-y divide-separator">
                {g.items.map((m) => {
                  const models = onlyOn(m);
                  const title = m.href && titles.get(m.href);
                  return (
                    <div key={m.id} id={m.id} className="grid scroll-mt-20 gap-x-6 gap-y-2 px-4 py-4 sm:grid-cols-[2fr_3fr] sm:px-5">
                      <dt className="min-w-0">
                        <span lang="en" className="block text-callout font-semibold">{m.en}</span>
                        {m.also && <span lang="en" className="block text-footnote text-secondary">{m.also}</span>}
                        <span className="block text-callout">{m.vi}</span>
                        {models && <span className="mt-1 block text-footnote text-secondary">{models}</span>}
                      </dt>
                      <dd className="min-w-0 text-callout text-pretty">
                        {m.what}
                        {title && (
                          <Link href={m.href!} className="-mb-2 flex min-h-11 items-center py-2 text-subhead text-accent-text hover:underline">
                            {title}
                          </Link>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
