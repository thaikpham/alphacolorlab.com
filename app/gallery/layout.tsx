import { Suspense } from "react";
import { connection } from "next/server";
import { gallery } from "@/app/content";
import { SplitLayout } from "@/app/components/SplitLayout";
import { GalleryIndex, type IndexData } from "@/app/components/gallery/GalleryIndex";
import { listPublicPhotos, listPublicProjects } from "@/lib/gallery/db";

/** Số ảnh theo dự án công khai và theo mẫu máy, cho cột index. */
async function indexData(): Promise<IndexData> {
  const [projects, photos] = await Promise.all([listPublicProjects(), listPublicPhotos()]);
  const byProject = new Map<string, number>();
  const byCamera = new Map<string, number>();
  for (const p of photos) {
    byProject.set(p.project_id, (byProject.get(p.project_id) ?? 0) + 1);
    if (p.camera_model) byCamera.set(p.camera_model, (byCamera.get(p.camera_model) ?? 0) + 1);
  }
  return {
    total: photos.length,
    projects: projects.map((p) => ({ slug: p.slug, name: p.name, count: byProject.get(p.id) ?? 0 })),
    cameras: [...byCamera.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([name, count]) => ({ name, count })),
  };
}

async function Index() {
  return <GalleryIndex data={await indexData()} />;
}

// Cả Gallery render lúc có request, không có vỏ dựng sẵn: trên Workers, ghép vỏ tĩnh với phần động (resume) lệch cây
// ("Expected the resume to render <io>…") nên React rơi về render trên trình duyệt. Trang nộp bài (params động) không bị.
export const instant = false;

export default async function GalleryLayout({ children }: { children: React.ReactNode }) {
  await connection();
  return (
    <SplitLayout
      header={<h1 className="text-display font-light">{gallery.title}</h1>}
      index={
        <Suspense fallback={<GalleryIndex data={{ total: 0, projects: [], cameras: [] }} />}>
          <Index />
        </Suspense>
      }
    >
      {children}
    </SplitLayout>
  );
}
