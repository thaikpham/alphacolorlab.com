import { Suspense } from "react";
import type { Metadata } from "next";
import { gallery } from "@/app/content";
import { SITE_URL } from "@/lib/site";
import { AllPhotos, GalleryShell } from "@/app/components/gallery/GalleryPages";

export const metadata: Metadata = {
  title: gallery.title,
  description: gallery.description,
  alternates: { canonical: `${SITE_URL}/gallery` },
};

// Chưa chọn gì: từ md cột phải hiện tất cả ảnh. Dưới md cột phải ẩn (SplitLayout), điện thoại thấy header + index.
export default function GalleryPage() {
  return (
    <GalleryShell title={gallery.all} back={false}>
      <Suspense>
        <AllPhotos />
      </Suspense>
    </GalleryShell>
  );
}
