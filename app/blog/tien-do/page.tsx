import { blog, seo } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { InfoTip } from "@/app/components/InfoTip";
import { ProgressTransfer } from "@/app/components/ProgressTransfer";
import { SITE_URL } from "@/lib/site";

const P = blog.transfer;

export const metadata = {
  title: `${P.title}${seo.blogSuffix}`,
  description: P.description,
  alternates: { canonical: `${SITE_URL}/blog/tien-do` },
};

/** Mang tiến độ giáo trình sang máy khác: /blog/tien-do#<dữ liệu>. Trang đọc và kiểm tra phần sau # ngay trên trình duyệt. */
export default function ProgressPage() {
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>
        <div className="mb-8 mt-4 flex items-center gap-2">
          <h1 className="text-title font-normal">{P.title}</h1>
          <InfoTip entry={P.tip} />
        </div>
        <div className="max-w-article">
          <ProgressTransfer />
        </div>
      </div>
    </div>
  );
}
