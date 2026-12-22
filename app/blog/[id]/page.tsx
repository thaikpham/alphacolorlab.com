import { notFound } from "next/navigation";
import { list, byId, posts, blocksOf, placeOf, prerequisitesOf, type Block } from "@/lib/blog";
import { OnYourCamera } from "@/app/components/OnYourCamera";
import { applyOf } from "@/lib/apply";
import { PhotoSim } from "@/app/components/PhotoSim";
import { SIMS } from "@/lib/sim";
import { PhotoCheck } from "@/app/components/PhotoCheck";
import practiceData from "@/data/practice.json" with { type: "json" };
import type { Practice } from "@/lib/practice";
import { LessonQuiz } from "@/app/components/LessonQuiz";
import { quizOf } from "@/lib/quizzes";
import { CourseNav } from "@/app/components/CourseNav";
import { Prerequisites } from "@/app/components/Prerequisites";
import { blog, seo } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { ArticleBody } from "@/app/components/ArticleBody";
import { ArticleToc } from "@/app/components/ArticleToc";
import { ArticleVariants } from "@/app/components/ArticleVariants";
import { Markdown } from "@/app/components/Markdown";
import { LinkRow } from "@/app/components/LinkRow";
import { resolve } from "@/lib/wikilinks";
import knowledgeData from "@/data/knowledge.json" with { type: "json" };
import { ShareSection } from "@/app/components/ShareBar";
import { SITE_URL } from "@/lib/site";
import { articleLd, breadcrumbLd, faqLd, leadImage } from "@/lib/jsonld";
import { JsonLdScript } from "@/app/components/JsonLdScript";

export async function generateStaticParams() {
  return [...list().map((a) => ({ id: a.id })), ...posts().map((p) => ({ id: p.slug }))];
}

// Ghi chú chỉ có cấp "cơ bản" / "nâng cao"; nhãn lấy từ thang cấp độ của blog
const noteLevel = (level: string) => blog.levels[level === "nâng cao" ? "mid" : "newbie"];

// Mục lục của một dãy khối; id đề mục khớp với ArticleBody (`${prefix}-${i}`)
const tocOf = (blocks: readonly Block[], prefix: string) =>
  blocks.flatMap((b, i) => (b.t === "h" ? [{ id: `${prefix}-${i}`, text: b.toc ?? b.text }] : []));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = byId(id);
  if (article) {
    const image = leadImage(blocksOf(article));
    return {
      title: `${article.title}${seo.blogSuffix}`,
      description: article.dek,
      alternates: { canonical: `${SITE_URL}/blog/${id}` },
      // A page-level openGraph replaces the layout's whole object, so siteName and locale are repeated here.
      openGraph: {
        type: "article",
        title: article.title,
        description: article.dek,
        url: `${SITE_URL}/blog/${id}`,
        siteName: seo.siteName,
        locale: "vi_VN",
        ...(image && { images: [image] }),
        ...(article.updatedAt && { modifiedTime: article.updatedAt }),
      },
    };
  }
  const post = posts().find((p) => p.slug === id);
  return post ? { title: `${post.title}${seo.blogSuffix}`, description: post.summary, alternates: { canonical: `${SITE_URL}/blog/${id}` } } : {};
}

// Blocking route: notFound() runs before the response starts, so an unknown article keeps its 404 status.
export const instant = false;

export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = byId(id);
  if (!article) {
    const post = posts().find((p) => p.slug === id);
    if (!post) notFound();
    return <PostPage post={post} />;
  }

  // Bài một bản: mục lục và id đề mục `section-N`. Bài nhiều bản: mỗi bản có mục lục và id riêng, xem ArticleVariants.
  const singleToc = article.variants ? [] : tocOf(blocksOf(article), "section");
  const hasToc = article.variants ? true : singleToc.length > 1;
  // Bản đầu là bản server dựng: ảnh đầu của bản đó tải sớm, bản còn lại tải lười
  const tabs = article.variants?.map((v, i) => ({
    id: v.id,
    label: v.label,
    models: v.models,
    toc: tocOf(v.blocks, `${v.id}-section`),
    body: <ArticleBody blocks={v.blocks} articleId={article.id} idPrefix={`${v.id}-section`} eager={i === 0} />,
  }));

  const topicLabel = blog.topics[article.topic];
  const levelLabel = blog.levels[article.level];

  const relatedArticles = article.meta.related.filter((r) => r.kind === "article");
  const relatedKnowledge = article.meta.related.filter((r) => r.kind === "knowledge");

  const knowledgeBySlug = new Map(
    (knowledgeData as Array<{ slug: string; title: string }>).map((k) => [k.slug, k])
  );

  // Vị trí trong giáo trình: quiz của bài chính, rồi thẻ "Giáo trình" (đã học, bài tiếp) đứng ngay sau thân bài
  const place = placeOf(`/blog/${article.id}`);

  const apply = applyOf(`/blog/${article.id}`);
  const sim = SIMS[`/blog/${article.id}`];
  const practice = (practiceData as Record<string, Practice>)[article.id];

  // Ô "Cần biết trước" mở đầu cột đọc, thẳng mép với thân bài
  const needs = prerequisitesOf(article);
  const before = needs.length > 0 && <Prerequisites items={needs} />;

  // Phần sau thân bài, dùng chung cho mọi bản
  const after = (
    <>
      {apply && <OnYourCamera apply={apply} />}
      {sim && <PhotoSim kind={sim} />}
      {practice && <PhotoCheck practice={practice} />}
      {place?.n && <LessonQuiz href={`/blog/${article.id}`} questions={quizOf(`/blog/${article.id}`)} />}
      {place && <CourseNav href={`/blog/${article.id}`} place={place} />}

      {/* Related knowledge */}
      {relatedKnowledge.length > 0 && (
        <section className="mb-12">
          <h2 className="text-title3 font-medium mb-3">{blog.detail.relatedKnowledge}</h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {relatedKnowledge.map((r) => {
              const note = knowledgeBySlug.get(r.id);
              const target = note ? resolve(note.title) : null;
              return target ? (
                <LinkRow
                  key={r.id}
                  href={target.href}
                  title={target.title}
                />
              ) : null;
            })}
          </div>
        </section>
      )}

      {/* Related articles */}
      {relatedArticles.length > 0 && (
        <section className="mb-12">
          <h2 className="text-title3 font-medium mb-3">{blog.detail.relatedArticles}</h2>
          <div className="rounded-card bg-card shadow-card divide-y divide-separator overflow-hidden">
            {relatedArticles
              .map((r) => byId(r.id))
              .filter((a): a is typeof article => !!a)
              .map((a) => (
                <LinkRow
                  key={a.id}
                  href={`/blog/${a.id}`}
                  title={a.title}
                  detail={a.dek}
                  trailing={a.read}
                />
              ))}
          </div>
        </section>
      )}

      {/* Sources */}
      {article.meta.sources.length > 0 && (
        <section>
          <h2 className="text-title3 font-medium mb-3">{blog.detail.sources}</h2>
          <div className="space-y-2">
            {article.meta.sources.map((src, i) => (
              <div key={i} className="text-footnote">
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent-text underline underline-offset-2 hover:opacity-75"
                >
                  {src.title}
                </a>
                {src.publisher && <span className="text-secondary"> · {src.publisher}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <JsonLdScript schema={articleLd({ title: article.title, description: article.dek, path: `/blog/${article.id}`, blocks: blocksOf(article), updatedAt: article.updatedAt, reviewedAt: article.meta.reviewedAt, authorName: article.meta.authorName })} />
      <JsonLdScript schema={faqLd(blocksOf(article))} />
      <JsonLdScript schema={breadcrumbLd([blog.list.title, "/blog"], [article.title, `/blog/${article.id}`])} />
      <ShareSection title={article.title} />
    </>
  );

  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-article-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>

        <div className="mb-8">
          <h1 className="text-title font-normal mb-3">{article.title}</h1>
          <p className="text-body text-secondary mb-4">{article.dek}</p>

          <div className="flex flex-wrap gap-2">
            <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
              {topicLabel}
            </span>
            <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
              {levelLabel}
            </span>
            <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
              {article.read}
            </span>
            {article.updatedAt && (
              <span className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
                {blog.detail.updatedLabel} {new Date(article.updatedAt).toLocaleDateString("vi-VN")}
              </span>
            )}
          </div>
        </div>

        {/* Container ≥ 48rem (@3xl): contents in a sticky left column, article on the right. Phones: one column, contents hidden; DOM order body, related, sources, comments. */}
        <div className="@container">
        <div className={hasToc ? "@3xl:grid @3xl:grid-cols-[14rem_minmax(0,1fr)] @3xl:gap-x-8" : undefined}>
        {tabs ? (
          <ArticleVariants tocLabel={blog.detail.toc} switchLabel={blog.detail.variants} variants={tabs} before={before}>
            {after}
          </ArticleVariants>
        ) : (
          <>
            {hasToc && <ArticleToc label={blog.detail.toc} items={singleToc} />}

            {/* Reading column: at most max-w-article, left against the contents; what is left on the right is the safe margin */}
            <div className="min-w-0 max-w-article">
            {before}
            <div className="mb-16">
              <ArticleBody blocks={blocksOf(article)} articleId={article.id} />
            </div>

            {after}
            </div>
          </>
        )}
        </div>
        </div>
      </div>
    </div>
  );
}

function PostPage({ post }: { post: ReturnType<typeof posts>[number] }) {
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-article-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>

        <div className="mb-8">
          <h1 className="text-title font-normal mb-3">{post.title}</h1>
          <p className="text-body text-secondary mb-4">{post.summary}</p>
          <div className="flex flex-wrap gap-2">
            {[blog.categories["ky-thuat"], noteLevel(post.level)].map((label) => (
              <span key={label} className="rounded-full bg-fill text-secondary text-footnote font-medium px-3 py-1">
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="max-w-article">
        <div className="mb-16">
          <Markdown body={post.body ?? ""} />
        </div>

        <JsonLdScript schema={articleLd({ title: post.title, description: post.summary, path: `/blog/${post.slug}` })} />
        <JsonLdScript schema={breadcrumbLd([blog.list.title, "/blog"], [post.title, `/blog/${post.slug}`])} />
        <ShareSection title={post.title} />
        </div>
      </div>
    </div>
  );
}
