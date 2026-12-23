import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { wiki } from "@/app/content";
import { Advisor } from "@/app/components/Advisor";
import { BackLink } from "@/app/components/BackLink";
import { InfoTip } from "@/app/components/InfoTip";
import { cameraPool, wikiCounts } from "@/lib/advisor/cameras";
import { linkTitles } from "@/lib/advisor/catalog";
import { PRICE_DATE } from "@/lib/advisor/prices";
import { ADVISOR_AI, ADVISOR_OPEN } from "@/lib/advisor/open";
import { SITE_URL } from "@/lib/site";

const t = wiki.advisor;

export const metadata: Metadata = { title: t.title, description: t.description, alternates: { canonical: `${SITE_URL}/wiki/tu-van` } };

// Tư vấn combo, chọn theo quy tắc hoặc bằng AI (ADVISOR_AI). Bật AI thì production trả 404 cho tới khi có giới hạn lượt (lib/advisor/open.ts).
export default function AdvisorPage() {
  if (!ADVISOR_OPEN) notFound();
  return (
    <div className="min-h-dvh bg-bg text-label">
      <div className="max-w-page mx-auto px-4 sm:px-6 md:px-8 xl:px-12 pt-6 pb-24 sm:pt-8 md:pt-6">
        <BackLink href="/wiki">{wiki.product.title}</BackLink>
        <div className="mt-4 mb-6 flex items-center gap-2">
          <h1 className="text-display font-light">{t.title}</h1>
          <InfoTip entry={ADVISOR_AI ? t.tipAi : t.tip} />
        </div>
        <Advisor titles={linkTitles()} pool={cameraPool()} lenses={wikiCounts().lens} priceDate={PRICE_DATE} />
      </div>
    </div>
  );
}
