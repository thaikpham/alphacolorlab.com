// Tra tên menu Anh–Việt (/blog/ten-menu). Dữ liệu ở data/menu-names.json: mỗi mục có tên tiếng Anh đúng chữ trong Help Guide của Sony,
// tên tiếng Việt theo bộ thuật ngữ Alphaskill, bài menu của trang hoặc tên chủ dự án gửi, một câu giải thích, bài liên quan (href, nếu có) và trang Help Guide theo từng máy (guide).
import data from '../data/menu-names.json' with { type: 'json' }
import { blog, cameraModels } from '../app/content.ts'
import { list } from './blog.ts'
import { entryHref, knowledge } from './wiki.ts'

type ModelId = (typeof cameraModels)[number]['id']
export type MenuName = { id: string; en: string; also?: string; vi: string; what: string; href?: string; guide: Partial<Record<ModelId, string>> }
export type MenuGroup = { id: string; title: string; items: MenuName[] }

export const MENU_NAMES_HREF = '/blog/ten-menu'

export const menuGroups = (): MenuGroup[] => data

export const menuNames = (): MenuName[] => menuGroups().flatMap((g) => g.items)

/** Mục này có trên máy nào: rỗng khi mọi máy đều có, thiếu ở một hoặc hai máy thì ghi máy thiếu cho ngắn. */
export function onlyOn(m: MenuName): string {
  const on = cameraModels.filter((c) => m.guide[c.id])
  const off = cameraModels.filter((c) => !m.guide[c.id])
  return !off.length ? '' : off.length < on.length ? blog.menuNames.missing(off.map((c) => c.name).join(', ')) : on.map((c) => c.name).join(', ')
}

/** Link Help Guide của một mục, theo từng máy. */
export const guideUrls = (m: MenuName): string[] =>
  cameraModels.filter((c) => m.guide[c.id]).map((c) => c.helpGuide.replace('index.html', m.guide[c.id]!))

/** Đường dẫn → tên của mọi bài viết và ghi chú kiến thức, để ghi tên bài liên quan. */
export const readingTitles = (): Map<string, string> =>
  new Map([
    ...list().map((a): [string, string] => [`/blog/${a.id}`, a.title]),
    ...knowledge().filter((n) => n.home === 'knowledge').map((n): [string, string] => [entryHref(n.slug), n.title]),
  ])
