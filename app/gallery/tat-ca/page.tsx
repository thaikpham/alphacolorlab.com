import { Suspense } from "react";
import type { Metadata } from "next";
import { gallery } from "@/app/content";
import { SITE_URL } from "@/lib/site";
import { AllPhotos, GalleryShell } from "@/app/components/gallery/GalleryPages";

// Cùng nội dung với /gallery (trang chi tiết cho điện thoại), nên canonical về /gallery.
export const metadata: Metadata = {
  title: `${gallery.all} · ${gallery.title}`,
  description: gallery.description,
  alternates: { canonical: `${SITE_URL}/gallery` },
};

export default function AllPhotosPage() {
  return (
    <GalleryShell title={gallery.all}>
      <Suspense>
        <AllPhotos />
      </Suspense>
    </GalleryShell>
  );
}
