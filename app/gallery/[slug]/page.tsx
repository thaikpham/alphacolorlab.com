import { Suspense } from "react";
import type { Metadata } from "next";
import { gallery } from "@/app/content";
import { SITE_URL } from "@/lib/site";
import { getProject } from "@/lib/gallery/db";
import { ProjectPhotos, pageCls } from "@/app/components/gallery/GalleryPages";
import { BackLink } from "@/app/components/BackLink";

// Dự án lấy từ Supabase lúc có request; danh sách có thể rỗng nên không có generateStaticParams.
export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: gallery.title, robots: { index: false } };
  return {
    title: `${project.name} · ${gallery.title}`,
    alternates: { canonical: `${SITE_URL}/gallery/${project.slug}` },
    robots: project.is_public ? undefined : { index: false },
  };
}

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className={pageCls}>
      <div className="md:hidden">
        <BackLink href="/gallery">{gallery.backToGallery}</BackLink>
      </div>
      <Suspense>
        <ProjectPhotos slug={params.then((p) => p.slug)} />
      </Suspense>
    </div>
  );
}
