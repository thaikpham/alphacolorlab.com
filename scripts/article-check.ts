// AIO/SEO structure and house-style checks for one article (the rules in AGENTS.md "Nội dung" and the alphaskill checklist).
//   node --experimental-strip-types scripts/article-check.ts <id | draft.json> [more…]   prints problems, exits 1 if any
// Giới hạn và cụm cấm nằm ở data/article-rules.json (cùng file với công cụ colorlab_article của alphaskill).
// Bài nhiều bản (variants): mỗi bản được kiểm như bài một bản; lỗi của bản có tiền tố [id bản].
// test/articles-aio.test.ts runs the same checks on every article in data/articles.json.
import { readFileSync } from 'node:fs'
import articles from '../data/articles.json' with { type: 'json' }
import rules from '../data/article-rules.json' with { type: 'json' }
import presetSets from '../data/preset-sets.json' with { type: 'json' }
import { resolve } from '../lib/wikilinks.ts'

type Rule = {
  id: string
  pattern: string
  flags: string
  message: string
  /** 'plain': kiểm tra sau khi bỏ wikilink và **. Mặc định 'raw'. */
  on?: 'plain' | 'raw'
  /** Có max thì là luật đếm: tổng số lần khớp không được vượt max. */
  max?: number
  /** Phạm vi đếm: 'blocks' (mặc định, không gồm tiêu đề và tóm tắt) hoặc 'all'. */
  scope?: 'all' | 'blocks'
}

const banned = rules.bannedPhrases as Rule[]
const faqAnswerBanned = rules.faqAnswerBanned as Rule[]
const sectionLeadBanned = rules.sectionLeadBanned as Rule[]
const headingBanned = rules.headingBanned as Rule[]
const { limits: L } = rules

const plain = (s: string) => s.replace(/\[\[(?:[^\]|]+\|)?([^\]]+)\]\]/g, '$1').replace(/\*\*/g, '')
const words = (s: string) => plain(s).split(/\s+/).filter(Boolean).length
const subject = (r: Rule, s: string) => (r.on === 'plain' ? plain(s) : s)
const matches = (r: Rule, s: string) => new RegExp(r.pattern, r.flags).test(subject(r, s))

/** Every reader-visible string of a block, for the style checks. */
function texts(b: any): string[] {
  switch (b.t) {
    case 'p': return [b.text]
    case 'h': return typeof b.toc === 'string' ? [b.text, b.toc] : [b.text]
    case 'tldr': return b.items
    case 'callout': return [b.label ?? '', b.text]
    case 'checklist': return [b.label ?? '', ...b.items]
    case 'steps': return [b.caption ?? '', ...b.items.flatMap((i: any) => [i.text ?? '', i.check ?? ''])]
    case 'table': return [...b.head, ...b.rows.flat(), b.caption ?? '']
    case 'faq': return b.items.flatMap((i: any) => [i.q, i.a])
    case 'figure': case 'compare': return [b.caption ?? '']
    default: return []
  }
}

/** Luật cấm, viết hoa câu mới, wikilink hỏng: chạy trên từng chuỗi hiển thị. */
function checkStrings(strings: string[]): string[] {
  const out: string[] = []
  for (const s of strings) {
    for (const r of banned) if (r.max === undefined && matches(r, s)) out.push(`${r.message}: "${s.slice(0, 60)}"`)
    // A dash swapped for a period leaves "Sony. xoay": the new sentence must start with a capital (M.M., v.v., F8... are fine)
    for (const m of plain(s).matchAll(/(?<![A-Z]\.[A-Z]|v\.v|\.\.|Prior)\. (\p{Ll}\S*)/gu)) out.push(`câu mới mở bằng chữ thường "${m[1]}": "${s.slice(0, 60)}"`)
    for (const m of s.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]+)?\]\]/g))
      if (!resolve(m[1])) out.push(`wikilink hỏng: [[${m[1]}]]`)
  }
  return out
}

/** Luật khối của một bản: tldr, faq, mục, set, steps, luật đếm. `head` là tiêu đề và tóm tắt, chỉ tính vào luật đếm scope 'all'. */
function checkBlocks(blocks: any[], head: string[]): string[] {
  const out: string[] = []
  const tldr = blocks[0]?.t === 'tldr' ? blocks[0] : null
  if (!tldr) out.push('khối đầu tiên phải là tldr')
  else {
    const n = words(tldr.items.join(' '))
    if (tldr.items.length !== L.tldrItems || n < L.tldrWords[0] || n > L.tldrWords[1])
      out.push(`tldr ${tldr.items.length} ý, ${n} từ; cần ${L.tldrItems} ý, ${L.tldrWords[0]}–${L.tldrWords[1]} từ`)
  }

  const faq = blocks.at(-1)?.t === 'faq' ? blocks.at(-1) : null
  if (!faq) out.push('khối cuối phải là faq')
  else {
    if (faq.items.length < L.faqItems[0] || faq.items.length > L.faqItems[1])
      out.push(`faq ${faq.items.length} câu, cần ${L.faqItems[0]}–${L.faqItems[1]}`)
    for (const { q, a: ans } of faq.items) {
      if (!q.trim().endsWith('?')) out.push(`faq "${q}" không kết thúc bằng ?`)
      const n = words(ans)
      if (n < L.faqAnswerWords[0] || n > L.faqAnswerWords[1]) out.push(`faq "${q}" trả lời ${n} từ, cần ${L.faqAnswerWords[0]}–${L.faqAnswerWords[1]}`)
      for (const r of faqAnswerBanned) if (matches(r, ans)) out.push(`faq "${q}" ${r.message}`)
    }
  }

  blocks.forEach((b, i) => {
    if (b.t !== 'h') return
    // Nhãn mục lục: không rỗng, không khoảng trắng thừa, tối đa tocMax ký tự, không kết thúc bằng dấu câu
    if (b.toc !== undefined) {
      const t = b.toc
      if (typeof t !== 'string' || !t.trim() || t !== t.trim()) out.push(`nhãn mục lục rỗng hoặc thừa khoảng trắng: "${t}"`)
      else if (t.length > L.tocMax) out.push(`nhãn mục lục dài quá ${L.tocMax} ký tự: "${t}"`)
      else if (/[.?:!]$/.test(t)) out.push(`nhãn mục lục không được kết thúc bằng . ? : !: "${t}"`)
    }
    // Icon đề mục: tùy chọn; nếu có thì phải là tên trong headingIcons (vẽ ở app/components/ArticleIcon.tsx)
    if (b.icon !== undefined && !(typeof b.icon === 'string' && rules.headingIcons.includes(b.icon))) out.push(`icon đề mục không có trong danh sách: "${b.icon}"`)
    const next = blocks[i + 1]
    const dup = headingBanned.find((r) => matches(r, b.text))
    if (next?.t === 'faq' || dup) out.push(`bỏ mục "${b.text}": ${dup?.message ?? 'khối faq cuối bài tự có tiêu đề'}`)
    else if (next?.t !== 'p') out.push(`mục "${b.text}" phải mở bằng một đoạn trả lời thẳng (p), đang là ${next?.t ?? 'trống'}`)
    else for (const r of sectionLeadBanned) if (matches(r, next.text)) out.push(`mục "${b.text}" ${r.message}`)
  })

  // Khối set phải trỏ tới bộ công khai trong data/preset-sets.json (bộ unlisted không hiện trong bài)
  for (const b of blocks) {
    if (b.t === 'set' && !(presetSets as { id: string; unlisted?: boolean }[]).some((s) => s.id === b.id && !s.unlisted)) out.push(`khối set: không có bộ "${b.id}" trong danh sách công khai`)
  }

  // Khối steps: số bước trong stepsItems; mỗi bước có text (việc làm) và check tùy chọn (dấu hiệu bước đã xong)
  for (const b of blocks) {
    if (b.t !== 'steps') continue
    const [min, max] = L.stepsItems
    const items: any[] = Array.isArray(b.items) ? b.items : []
    if (items.length < min || items.length > max) out.push(`khối steps cần ${min} đến ${max} bước, đang có ${items.length}`)
    if (typeof b.caption !== 'string' || !b.caption.trim()) out.push('khối steps thiếu chú thích (caption)')
    items.forEach((it, i) => {
      if (typeof it?.text !== 'string' || !it.text.trim() || it.text !== it.text.trim()) out.push(`bước ${i + 1} của khối steps rỗng hoặc thừa khoảng trắng: "${it?.text}"`)
      if (it?.check !== undefined && (typeof it.check !== 'string' || !it.check.trim() || it.check !== it.check.trim())) out.push(`kiểm của bước ${i + 1} rỗng hoặc thừa khoảng trắng: "${it.check}"`)
    })
  }

  const blockTexts = blocks.flatMap(texts)
  out.push(...checkStrings(blockTexts))

  for (const r of banned) {
    if (r.max === undefined) continue
    const pool = r.scope === 'all' ? [...head, ...blockTexts] : blockTexts
    const n = pool.reduce((k, s) => k + [...subject(r, s).matchAll(new RegExp(r.pattern, r.flags + 'g'))].length, 0)
    if (n > r.max) out.push(`${r.message}: ${n} lần, tối đa ${r.max}`)
  }
  return out
}

/** Các bản cần kiểm: `variants` (mỗi bản có blocks riêng) hoặc `blocks` (một bản). Lỗi cấu trúc đưa vào `errors`. */
function bundlesOf(a: any): { bundles: { label: string | null; blocks: any[] }[]; errors: string[] } {
  const errors: string[] = []
  const hasBlocks = a.blocks !== undefined
  const hasVariants = a.variants !== undefined
  if (hasBlocks === hasVariants) return { bundles: [], errors: ['bài phải có đúng một trong hai: blocks (một bản) hoặc variants (nhiều bản)'] }
  if (!hasVariants) {
    if (!Array.isArray(a.blocks)) return { bundles: [], errors: ['blocks phải là mảng'] }
    return { bundles: [{ label: null, blocks: a.blocks }], errors }
  }
  if (!Array.isArray(a.variants) || a.variants.length === 0) return { bundles: [], errors: ['variants phải là mảng có ít nhất một bản'] }

  const bundles: { label: string | null; blocks: any[] }[] = []
  const ids = new Set<string>()
  const owners = new Map<string, string>()
  for (const v of a.variants) {
    if (typeof v?.id !== 'string' || !v.id.trim()) {
      errors.push(`bản thiếu id: ${JSON.stringify(v?.id)}`)
      continue
    }
    const id: string = v.id
    if (ids.has(id)) errors.push(`trùng id bản: "${id}"`)
    ids.add(id)
    if (typeof v.label !== 'string' || !v.label.trim()) errors.push(`bản "${id}" thiếu label`)
    if (!Array.isArray(v.models) || v.models.length === 0 || v.models.some((m: unknown) => typeof m !== 'string' || !m)) {
      errors.push(`bản "${id}": models phải là mảng có ít nhất một mã máy`)
    } else {
      // Một máy chỉ thuộc một bản, để chọn bản mặc định không mơ hồ
      for (const m of v.models as string[]) {
        const owner = owners.get(m)
        if (owner && owner !== id) errors.push(`máy "${m}" thuộc cả hai bản "${owner}" và "${id}"`)
        owners.set(m, id)
      }
    }
    if (!Array.isArray(v.blocks)) {
      errors.push(`bản "${id}": blocks phải là mảng`)
      continue
    }
    bundles.push({ label: id, blocks: v.blocks })
  }
  return { bundles, errors }
}

export function checkArticle(a: any): string[] {
  const out: string[] = []
  const dek = (a.dek ?? '').length
  if (dek < L.dekChars[0] || dek > L.dekChars[1]) out.push(`dek ${dek} ký tự, cần ${L.dekChars[0]}–${L.dekChars[1]}`)

  // Tiêu đề, tóm tắt và năm đọc dùng chung cho mọi bản: kiểm một lần
  out.push(...checkStrings([a.title ?? '', a.dek ?? '']))
  if (!new RegExp(rules.readPattern).test(a.read ?? '')) out.push(`read "${a.read}" sai dạng "N phút đọc"`)
  if (a.pinned !== undefined && !(Number.isInteger(a.pinned) && a.pinned > 0)) out.push(`pinned "${a.pinned}" phải là số nguyên dương`)

  const { bundles, errors } = bundlesOf(a)
  out.push(...errors)
  const head = [a.title ?? '', a.dek ?? '']
  for (const bundle of bundles) {
    for (const p of checkBlocks(bundle.blocks, head)) out.push(bundle.label ? `[${bundle.label}] ${p}` : p)
  }
  return out
}

const load = (arg: string) =>
  arg.endsWith('.json') ? JSON.parse(readFileSync(arg, 'utf8')) : (articles as any[]).find((x) => x.id === arg)

if (process.argv[1]?.endsWith('article-check.ts')) {
  let bad = 0
  for (const arg of process.argv.slice(2)) {
    const a = load(arg)
    if (!a) throw new Error(`no article ${arg}`)
    const problems = checkArticle(a)
    bad += problems.length
    console.log(problems.length ? `✗ ${a.id}\n${problems.map((p) => `  - ${p}`).join('\n')}` : `✓ ${a.id}`)
  }
  process.exitCode = bad ? 1 : 0
}
