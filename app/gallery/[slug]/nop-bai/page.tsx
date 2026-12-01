import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { gallery } from "@/app/content";
import { getProject } from "@/lib/gallery/db";
import { publicProject } from "@/lib/gallery/types";
import { pageCls } from "@/app/components/gallery/GalleryPages";
import { SubmitForm } from "@/app/components/gallery/SubmitForm";
import { BackLink } from "@/app/components/BackLink";

export const instant = false;

// Trang nộp bài không cần lên Google
export const metadata: Metadata = { title: gallery.submitLink, robots: { index: false } };

async function Form({ slug }: { slug: Promise<string> }) {
  const project = await getProject(await slug);
  if (!project) notFound();
  return <SubmitForm project={publicProject(project)} />;
}

export default function SubmitPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className={pageCls}>
      <div className="md:hidden">
        <BackLink href="/gallery">{gallery.backToGallery}</BackLink>
      </div>
      <Suspense>
        <Form slug={params.then((p) => p.slug)} />
      </Suspense>
    </div>
  );
}
