import type { Metadata } from "next";
import { consoleApp, kolSets } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { SetDetail } from "@/app/components/SetDetail";
import { listedSets, validatePresetSets } from "@/lib/presetSets";
import presetSetsJson from "@/data/preset-sets.json";
import { SITE_URL } from "@/lib/site";

const SETS = validatePresetSets(presetSetsJson);
// Bộ ẩn (unlisted) không mở được
const LISTED = listedSets(SETS);
// Không có generateStaticParams: danh sách bộ công khai có thể rỗng mà Cache Components không cho rỗng. instant = false cho trang chờ khi render theo yêu cầu.
export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const set = LISTED.find((s) => s.id === id);
  if (!set) return { title: kolSets.title, robots: { index: false } };
  return { title: set.name, description: kolSets.description(set.name), alternates: { canonical: `${SITE_URL}/bo-m1-m4/${set.id}` } };
}

// Chỉ bộ công khai trong repo mở tại đây; id khác (kể cả bộ ẩn) hiện dòng "không tìm thấy".
export default async function SharedSetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const set = LISTED.find((s) => s.id === id);

  return (
    <div className="px-4 sm:px-6 md:px-8 pt-6 pb-16 sm:pt-8 md:pt-6">
      <BackLink href="/console">{consoleApp.title}</BackLink>
      {/* Không có bộ để hiện: h1 ẩn để trang vẫn có đúng một h1 (SetDetail tự có h1) */}
      {set ? <SetDetail set={set} /> : (
        <>
          <h1 className="sr-only">{kolSets.title}</h1>
          <p className="mt-4 text-body text-secondary">{kolSets.notFound}</p>
        </>
      )}
    </div>
  );
}
