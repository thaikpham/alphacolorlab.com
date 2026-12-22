import { blog, seo } from "@/app/content";
import { BackLink } from "@/app/components/BackLink";
import { InfoTip } from "@/app/components/InfoTip";
import { ReviewQuiz } from "@/app/components/ReviewQuiz";
import { SITE_URL } from "@/lib/site";

const Q = blog.quiz;

export const metadata = {
  title: `${Q.reviewTitle}${seo.blogSuffix}`,
  description: Q.reviewLead,
  alternates: { canonical: `${SITE_URL}/blog/on-tap` },
};

/** Ôn tập: các câu quiz từng trả lời sai đã tới hạn hôm nay (lib/quiz.ts), dữ liệu chỉ có trên máy người học. */
export default function ReviewPage() {
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/blog">{blog.detail.back}</BackLink>
        <div className="mb-8 mt-4 flex items-center gap-2">
          <h1 className="text-title font-normal">{Q.reviewTitle}</h1>
          <InfoTip entry={Q.tip} />
        </div>
        <div className="max-w-article">
          <ReviewQuiz />
        </div>
      </div>
    </div>
  );
}
