/**
 * Bài giới thiệu ngắn ở trang máy ảnh và ống kính của Product Wiki: phân khúc, hợp với ai,
 * điểm mạnh nhất, điểm nổi bật, cách dùng để quay chụp. Viết tay trong data/product-intros.json
 * (khóa là slug sản phẩm), không sinh từ thông số; scripts/product-specs.ts không ghi file này.
 * Chỉ server: trang /wiki/san-pham/[slug] đọc, không vào bundle client.
 */
import data from '../data/product-intros.json' with { type: 'json' }

export type ProductIntro = {
  /** Phân khúc: máy hoặc ống này là gì, đứng ở đâu trong dòng sản phẩm. */
  readonly segment: string
  readonly audience: string
  readonly best: string
  readonly points: readonly string[]
  /** [nhu cầu, cách dùng] */
  readonly uses: readonly (readonly [string, string])[]
}

const intros = data as unknown as Record<string, ProductIntro>

export function productIntro(slug: string): ProductIntro | undefined {
  return slug.startsWith('$') || !Object.hasOwn(intros, slug) ? undefined : intros[slug]
}

/** Slug có bài giới thiệu (bỏ khóa ghi chú "$comment"). */
export function introSlugs(): string[] {
  return Object.keys(intros).filter((k) => !k.startsWith('$'))
}
