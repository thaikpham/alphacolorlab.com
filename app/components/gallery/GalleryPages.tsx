/** Phần thân các trang Gallery (server). Dữ liệu đọc lúc có request, bọc Suspense ở trang gọi. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { gallery as T } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { getProject, listProjectPhotos, listPublicPhotos, galleryConfigured } from "@/lib/gallery/db";
import { publicPhoto } from "@/lib/gallery/publicPhoto";
import { PhotoGrid } from "./PhotoGrid";

export const pageCls = "px-4 sm:px-6 md:px-8 pt-6 pb-16 sm:pt-8 md:pt-6";

export function GalleryShell({ title, back = true, children }: { title: string; back?: boolean; children: React.ReactNode }) {
  return (
    <div className={pageCls}>
      {back && (
        <div className="md:hidden">
          <BackLink href="/gallery">{T.backToGallery}</BackLink>
        </div>
      )}
      <h1 className="mb-6 text-title font-semibold">{title}</h1>
      {children}
    </div>
  );
}

export async function AllPhotos() {
  // Đọc trước rồi mới xét env: listPublicPhotos chờ request (connection), nên env là của Worker chứ không phải của máy build
  const photos = await listPublicPhotos();
  if (!galleryConfigured()) return <p className="text-body text-secondary">{T.notConfigured}</p>;
  return <PhotoGrid photos={photos.map(publicPhoto)} />;
}

export async function CameraPhotos({ model }: { model: Promise<string> }) {
  const photos = await listPublicPhotos(await model);
  return <PhotoGrid photos={photos.map(publicPhoto)} sortable={false} />;
}

export async function ProjectPhotos({ slug }: { slug: Promise<string> }) {
  const project = await getProject(await slug);
  if (!project) notFound();
  if (!project.is_public) {
    return (
      <div className="space-y-4">
        <h1 className="text-title font-semibold">{project.name}</h1>
        <p className="text-body text-secondary">{T.private}</p>
        <Link href={`/gallery/${project.slug}/nop-bai`} className="inline-flex h-11 items-center rounded-full bg-accent px-5 text-subhead font-semibold text-on-accent">
          {T.submitLink}
        </Link>
      </div>
    );
  }
  const photos = await listProjectPhotos(project.id);
  return (
    <>
      <h1 className="mb-6 text-title font-semibold">{project.name}</h1>
      <PhotoGrid photos={photos.map(publicPhoto)} />
    </>
  );
}
