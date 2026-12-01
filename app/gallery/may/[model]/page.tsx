import { Suspense } from "react";
import type { Metadata } from "next";
import { gallery } from "@/app/content";
import { SITE_URL } from "@/lib/site";
import { CameraPhotos, pageCls } from "@/app/components/gallery/GalleryPages";
import { BackLink } from "@/app/components/BackLink";

// Mẫu máy lấy từ EXIF lúc có request, không dựng sẵn.
export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ model: string }> }): Promise<Metadata> {
  const model = decodeURIComponent((await params).model);
  return { title: `${model} · ${gallery.title}`, alternates: { canonical: `${SITE_URL}/gallery/may/${encodeURIComponent(model)}` } };
}

async function Title({ params }: { params: Promise<{ model: string }> }) {
  return <>{decodeURIComponent((await params).model)}</>;
}

export default function CameraPage({ params }: { params: Promise<{ model: string }> }) {
  const model = params.then((p) => decodeURIComponent(p.model));
  return (
    <div className={pageCls}>
      <div className="md:hidden">
        <BackLink href="/gallery">{gallery.backToGallery}</BackLink>
      </div>
      <h1 className="mb-6 text-title font-semibold">
        <Suspense>
          <Title params={params} />
        </Suspense>
      </h1>
      <Suspense>
        <CameraPhotos model={model} />
      </Suspense>
    </div>
  );
}
