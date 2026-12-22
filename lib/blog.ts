/**
 * Blog data accessor with typed Article interface.
 */

import articlesData from '../data/articles.json' with { type: 'json' }
import learningPathsData from '../data/learning-paths.json' with { type: 'json' }
import knowledgeData from '../data/knowledge.json' with { type: 'json' }
import { entryHref, knowledgeBySlug } from './wiki.ts'

export type Block =
  | { t: 'tldr'; items: readonly string[] }
  | { t: 'h'; text: string; toc?: string; icon?: string }
  | { t: 'p'; text: string }
  | { t: 'menu'; old: string; new: string; oldVi?: string }
  | { t: 'table'; head: readonly string[]; rows: readonly (readonly string[])[]; caption: string }
  | { t: 'callout'; label: string; text: string }
  | { t: 'compare'; beforeLabel: string; afterLabel: string; caption: string }
  | { t: 'checklist'; label: string; items: readonly string[] }
  | { t: 'steps'; caption: string; items: readonly { text: string; check?: string }[] }
  | { t: 'faq'; items: readonly { q: string; a: string }[] }
  | {
      t: 'figure'
      caption: string
      src: string
      alt?: string
      width?: number
      height?: number
    }
  | { t: 'embed'; provider: 'youtube' | 'vimeo'; id: string; caption: string }
  | { t: 'set'; id: string }

export type Source = {
  url: string
  title: string
  publisher?: string
  checkedAt?: string
  scope?: string
}

export type ArticleMeta = {
  related: Array<{ kind: 'knowledge' | 'article'; id: string }>
  prerequisites: string[]
  concepts: string[]
  sources: readonly Source[]
  authorName: string | null
  reviewedAt: string | null
  section: string | null
  order: string | null
}

/** Một bản của bài (ví dụ Legacy Menu, New-gen Menu): nội dung riêng, chọn bằng công tắc trên trang. */
export type Variant = {
  readonly id: string
  readonly label: string
  /** Ids máy (app/content.ts: zve10, a6400, a7c2) mà bản này là mặc định. */
  readonly models: readonly string[]
  readonly blocks: readonly Block[]
}

export type Article = {
  readonly id: string
  readonly kind: 'article'
  readonly topic: 'af' | 'exposure' | 'composition' | 'gear' | 'color' | 'video'
  readonly level: 'newbie' | 'mid' | 'pro'
  readonly archetype: string
  readonly read: string
  readonly title: string
  readonly dek: string
  /** Bài một bản. Bài nhiều bản dùng `variants` thay cho `blocks` (đúng một trong hai). */
  readonly blocks?: readonly Block[]
  readonly variants?: readonly Variant[]
  readonly meta: ArticleMeta
  readonly updatedAt?: string
  readonly category?: string
}

export type LearningPathStep = {
  kind: 'blog' | 'knowledge'
  id?: string
  slug?: string
  reason: string
}

/** Một chặng của giáo trình Blog. goals: ba điều làm được sau chặng; steps: bài học chính, có lý do; more: đọc thêm và thuật ngữ, không tính vào tiến độ. */
export type LearningPath = {
  slug: string
  title: string
  draft: boolean
  lead: string
  goals: string[]
  steps: LearningPathStep[]
  more?: { kind: 'blog' | 'knowledge'; id?: string; slug?: string }[]
}

export type Knowledge = {
  readonly slug: string
  readonly title: string
  readonly summary: string
  readonly level: 'cơ bản' | 'nâng cao'
  readonly body: string
  readonly group: 'merged' | 'post' | 'menu-terms' | 'concepts' | 'camera' | 'specs'
  readonly home?: 'blog' | 'knowledge' | 'product'
  readonly mergedInto?: string
  readonly category?: string
}

export function list(): Article[] {
  return articlesData as Article[]
}

export function byId(id: string): Article | undefined {
  const articles = list()
  return articles.find((a) => a.id === id)
}

export function knowledge(): Knowledge[] {
  return knowledgeData as Knowledge[]
}

export function posts(): Knowledge[] {
  return knowledge().filter((k) => k.group === 'post')
}

export function learningPaths(): LearningPath[] {
  return learningPathsData as LearningPath[]
}

export function learningPathBySlug(slug: string): LearningPath | undefined {
  return learningPaths().find((p) => p.slug === slug)
}

export function publishedLearningPaths(): LearningPath[] {
  return learningPaths().filter((p) => !p.draft)
}

/** Các bước của lộ trình kèm đường dẫn và tên bài (ghi chú đã gộp thì dẫn tới bài gộp). Bước trỏ tới bài không có thì ném lỗi: build hỏng thay vì thiếu bước. */
export function pathSteps(p: LearningPath): { href: string; title: string; reason: string }[] {
  return p.steps.map(({ kind, id = '', slug = '', reason }) => {
    const title = kind === 'blog' ? byId(id)?.title : knowledgeBySlug(slug)?.title
    if (!title) throw new Error(`Lộ trình ${p.slug}: không có ${kind} "${id || slug}"`)
    return { href: kind === 'blog' ? `/blog/${id}` : entryHref(slug), title, reason }
  })
}

export function isPublished(item: { draft?: boolean }): boolean {
  return !item.draft || process.env.NODE_ENV !== 'production'
}

/** Ảnh đầu bài: khối figure đầu tiên. svg hiện nguyên (object-contain), còn lại là ảnh raster (object-cover). */
export type Thumb = { src: string; svg: boolean }

/** Khối của một bản; không truyền id thì lấy bản đầu (bản mặc định: ảnh đại diện, JSON-LD). */
export function blocksOf(a: Article, variantId?: string): readonly Block[] {
  if (!a.variants) return a.blocks ?? []
  return a.variants.find((v) => v.id === variantId)?.blocks ?? a.variants[0].blocks
}

/** Mọi khối của mọi bản: để quét wikilink trong đồ thị. */
export function allBlocks(a: Article): readonly Block[] {
  return a.variants ? a.variants.flatMap((v) => v.blocks) : (a.blocks ?? [])
}

export function thumbOf(a: Article): Thumb | undefined {
  const figure = blocksOf(a).find((b): b is Extract<Block, { t: 'figure' }> => b.t === 'figure')
  return figure ? { src: figure.src, svg: figure.src.endsWith('.svg') } : undefined
}

/** Một mục của giáo trình Blog: bài viết (có ảnh đầu, thời gian đọc) hoặc ghi chú kiến thức. */
export type Lesson = { href: string; title: string; reason?: string; read?: string; image?: Thumb; note: boolean }

/** Một chặng của giáo trình: bài học chính (theo thứ tự, tính vào tiến độ), rồi đọc thêm (bài viết) và thuật ngữ (ghi chú). */
export type Chapter = { slug: string; href: string; n: number; title: string; lead: string; goals: string[]; lessons: Lesson[]; more: Lesson[]; terms: Lesson[] }

function lessonOf(p: LearningPath, { kind, id = '', slug = '', reason }: { kind: 'blog' | 'knowledge'; id?: string; slug?: string; reason?: string }): Lesson {
  if (kind === 'blog') {
    const a = byId(id)
    if (!a) throw new Error(`Chặng ${p.slug}: không có bài "${id}"`)
    return { href: `/blog/${id}`, title: a.title, reason, read: a.read, image: thumbOf(a), note: false }
  }
  const n = knowledgeBySlug(slug)
  if (!n) throw new Error(`Chặng ${p.slug}: không có ghi chú "${slug}"`)
  const href = entryHref(slug)
  // Ghi chú đã gộp vào một bài: mục là bài đó
  const merged = href.startsWith('/blog/kien-thuc/') ? undefined : byId(href.slice('/blog/'.length))
  return merged ? { href, title: merged.title, reason, read: merged.read, image: thumbOf(merged), note: false } : { href, title: n.title, reason, note: true }
}

/** Giáo trình Blog: các chặng đã mở, theo thứ tự trong data/learning-paths.json. Mỗi bài viết và mỗi ghi chú kiến thức thuộc đúng một chặng (test/blog.test.ts). */
export function course(): Chapter[] {
  return learningPaths().filter(isPublished).map((p, i) => {
    const extra = (p.more ?? []).map((m) => lessonOf(p, m))
    return {
      slug: p.slug,
      href: `/blog/lo-trinh/${p.slug}`,
      n: i + 1,
      title: p.title,
      lead: p.lead,
      goals: p.goals,
      lessons: p.steps.map((st) => lessonOf(p, st)),
      more: extra.filter((l) => !l.note),
      terms: extra.filter((l) => l.note),
    }
  })
}

/** Bài và ghi chú cần biết trước khi đọc một bài (meta.prerequisites). Trong giáo trình, chúng luôn đứng trước bài đó (test/blog.test.ts). */
export function prerequisitesOf(a: Article): { href: string; title: string }[] {
  return a.meta.prerequisites.map((id) => {
    const article = byId(id)
    if (article) return { href: `/blog/${id}`, title: article.title }
    const note = knowledgeBySlug(id)
    if (!note) throw new Error(`Bài ${a.id}: không có kiến thức "${id}"`)
    return { href: entryHref(id), title: note.title }
  })
}

/** Vị trí của một bài trong giáo trình: chặng, số thứ tự và bài kế tiếp (chỉ bài học chính; hết chặng thì bài đầu chặng sau). */
export type Place = { chapter: { href: string; n: number; title: string }; n?: number; total: number; next?: { href: string; title: string } }

export function placeOf(href: string): Place | undefined {
  const all = course()
  for (const [ci, c] of all.entries()) {
    const at = c.lessons.findIndex((l) => l.href === href)
    if (at < 0 && ![...c.more, ...c.terms].some((l) => l.href === href)) continue
    // Đọc thêm và Thuật ngữ không nằm trong thứ tự học: không có bài tiếp, chỉ dẫn về chặng
    const following = at < 0 ? undefined : at + 1 < c.lessons.length ? c.lessons[at + 1] : all[ci + 1]?.lessons[0]
    return {
      chapter: { href: c.href, n: c.n, title: c.title },
      n: at >= 0 ? at + 1 : undefined,
      total: c.lessons.length,
      next: following && { href: following.href, title: following.title },
    }
  }
  return undefined
}

