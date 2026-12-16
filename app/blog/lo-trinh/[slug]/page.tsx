import { notFound } from "next/navigation";
import { learningPathBySlug, pathSteps, publishedLearningPaths, isPublished } from "@/lib/blog";
import { BackLink } from "@/app/components/BackLink";
import { PathSteps } from "@/app/components/PathSteps";
import { ShareSection } from "@/app/components/ShareBar";
import { blog, seo } from "@/app/content";
import { JsonLdScript } from "@/app/components/JsonLdScript";
import { breadcrumbLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/site";

// Only publish non-draft paths at build time. Draft paths render in dev only.
export async function generateStaticParams() {
  const paths = publishedLearningPaths();
  if (paths.length === 0) {
    // Return a dummy param to satisfy Next.js requirements, will 404 at runtime
    return [{ slug: '__placeholder__' }];
  }
  return paths.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const path = learningPathBySlug(slug);

  if (!path || !isPublished(path)) return {};

  return {
    title: `${path.title}${seo.blogSuffix}`,
    description: path.lead,
    alternates: {
      canonical: `${SITE_URL}/blog/lo-trinh/${slug}`,
    },
  };
}

// Blocking route: notFound() runs before the response starts, so a missing path keeps its 404 status.
export const instant = false;

export default async function LearningPathPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const path = learningPathBySlug(slug);

  if (!path || !isPublished(path)) {
    notFound();
  }

  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 pt-6 pb-8 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>
        <h1 className="text-display font-light mb-4 mt-4">{path.title}</h1>
        <p className="text-body text-secondary max-w-2xl mb-8">{path.lead}</p>

        <PathSteps steps={pathSteps(path)} />
        <JsonLdScript schema={breadcrumbLd([blog.list.title, "/blog"], [path.title, `/blog/lo-trinh/${path.slug}`])} />
        <ShareSection title={path.title} />
      </div>
    </div>
  );
}
