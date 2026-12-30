// Server side of search: one SearchItem per note, article, product, recipe, menu name and tool page. Served as /search-index.json.
// data/search-phrases.json: cách khách hay gõ cho từng bài ("ảnh bị mờ"), thêm vào từ khóa của bài đó.
import knowledge from '../data/knowledge.json' with { type: 'json' }
import articles from '../data/articles.json' with { type: 'json' }
import products from '../data/products.json' with { type: 'json' }
import presets from './zve10/presets.json' with { type: 'json' }
import phrases from '../data/search-phrases.json' with { type: 'json' }
import sets from '../data/preset-sets.json' with { type: 'json' }
import { blog, search } from '../app/content.ts'
import { MENU_NAMES_HREF, menuNames } from './menuNames.ts'
import { entryHref, productHref } from './wiki.ts'
import type { SearchItem } from './search.ts'

export function buildIndex(): SearchItem[] {
  const items: SearchItem[] = []

  // Ghi chú gộp vào bài viết: tên và bí danh của nó thành từ khóa của bài viết
  const mergedTerms = new Map<string, string[]>()
  for (const n of knowledge) {
    const into = (n as { mergedInto?: string }).mergedInto
    if (into) mergedTerms.set(into, [...(mergedTerms.get(into) ?? []), n.title, ...n.aliases])
    else
      items.push({
        kind: n.home === 'blog' ? 'article' : 'note',
        title: n.title,
        extra: n.aliases.join(', '),
        summary: n.summary,
        href: entryHref(n.slug),
      })
  }

  // Chủ đề của bài (nhãn tiếng Việt trong blog.topics) là từ khóa của bài viết
  const topicLabels = blog.topics as Record<string, string>
  for (const a of articles)
    items.push({ kind: 'article', title: a.title, extra: [topicLabels[a.topic], ...(mergedTerms.get(a.id) ?? [])].filter(Boolean).join(', '), summary: a.dek, href: `/blog/${a.id}` })

  // Products: name, code, short spec summary
  for (const p of products) {
    const s = p.specs as any
    const focal = s.focalMin === s.focalMax ? `${s.focalMin}mm` : `${s.focalMin}–${s.focalMax}mm`
    const summary =
      p.kind === 'camera' ? [s.sensorType, `${s.megapixels} MP`].filter(Boolean).join(' · ')
      : p.kind === 'lens' ? [focal, `F${s.apertureMax}`].join(' · ')
      : ''
    items.push({ kind: 'product', title: p.name, extra: p.code, summary, href: productHref(p.slug) })
  }

  for (const p of presets) items.push({ kind: 'recipe', title: p.name, extra: p.group, summary: p.description_vi, href: `/colors/${p.id}` })

  // Tên menu Anh–Việt: tên tiếng Anh là tiêu đề, dẫn thẳng tới mục đó trong trang tra
  for (const m of menuNames()) items.push({ kind: 'menu', title: m.en, extra: [m.vi, m.also].filter(Boolean).join(', '), summary: `${m.vi}: ${m.what}`, href: `${MENU_NAMES_HREF}#${m.id}` })

  // Trang công cụ và bộ M1–M4 công khai
  for (const p of search.pages) items.push({ kind: 'tool', title: p.title, extra: p.words.join(', '), summary: p.summary, href: p.href })
  for (const s of sets as { id: string; name: string; unlisted?: boolean }[])
    if (!s.unlisted) items.push({ kind: 'tool', title: search.set.title(s.name), extra: search.set.words.join(', '), summary: search.set.summary, href: `/bo-m1-m4/${s.id}` })

  const said = phrases as Record<string, string[]>
  return items.map((i) => (said[i.href] ? { ...i, extra: [i.extra, ...said[i.href]].filter(Boolean).join(', ') } : i))
}
