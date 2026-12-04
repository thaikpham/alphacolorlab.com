import type { ProductIntro as Intro } from "@/lib/productIntros";
import { wiki } from "@/app/content";

const t = wiki.product.about;

/** Bài giới thiệu ngắn ở trang sản phẩm, cột đọc rộng như bài viết. */
export function ProductIntro({ intro, kind }: { intro: Intro; kind: string }) {
  return (
    <section className="mb-8 max-w-article">
      <h2 className="text-title3 font-medium mb-3">{t.title}</h2>
      <p className="text-body leading-relaxed">{intro.segment}</p>

      <h3 className="text-body font-semibold mt-6 mb-2">{t.audience}</h3>
      <p className="text-body leading-relaxed">{intro.audience}</p>

      <h3 className="text-body font-semibold mt-6 mb-2">{t.best}</h3>
      <p className="text-body leading-relaxed">{intro.best}</p>

      <h3 className="text-body font-semibold mt-6 mb-2">{t.points}</h3>
      <ul className="list-disc pl-5 space-y-1.5 text-body leading-relaxed">
        {intro.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <h3 className="text-body font-semibold mt-6 mb-2">{kind === "accessory" ? t.usesAccessory : t.uses}</h3>
      <ul className="list-disc pl-5 space-y-1.5 text-body leading-relaxed">
        {intro.uses.map(([need, how]) => (
          <li key={need}>
            <span className="font-semibold">{need}:</span> {how}
          </li>
        ))}
      </ul>
    </section>
  );
}
