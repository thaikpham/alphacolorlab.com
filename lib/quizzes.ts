/** Câu hỏi của giáo trình (server): data/quizzes.json, khóa là đường dẫn bài. Đề mục đọc lại ghi bằng chữ (`section`), đổi sang id của ArticleBody ở đây. */
import quizData from '../data/quizzes.json' with { type: 'json' }
import { blocksOf, byId, course, type Block } from './blog.ts'
import type { Question, QuizBook } from './quiz.ts'

export type RawQuestion = { q: string; options: string[]; answer: number; why: string; section?: string }

export const rawQuizzes = quizData as Record<string, RawQuestion[]>

/** Id của một đề mục trong từng bản của bài. Đề mục không có thì ném lỗi: build hỏng thay vì nút đọc lại không đi đâu. */
function anchorsOf(href: string, section: string): string[] {
  const a = byId(href.slice('/blog/'.length))
  const bodies: { prefix: string; blocks: readonly Block[] }[] = !a ? [] : a.variants ? a.variants.map((v) => ({ prefix: `${v.id}-section`, blocks: v.blocks })) : [{ prefix: 'section', blocks: blocksOf(a) }]
  return bodies.map(({ prefix, blocks }) => {
    const i = blocks.findIndex((b) => b.t === 'h' && (b.toc ?? b.text) === section)
    if (i < 0) throw new Error(`Quiz ${href}: không có đề mục "${section}"`)
    return `${prefix}-${i}`
  })
}

export function quizOf(href: string): Question[] {
  return (rawQuizzes[href] ?? []).map(({ section, ...q }) => ({ ...q, ...(section && { anchors: anchorsOf(href, section) }) }))
}

/** Câu hỏi của mọi bài chính, theo thứ tự giáo trình. */
export function quizBook(): QuizBook {
  return Object.fromEntries(course().flatMap((c) => c.lessons.map((l) => [l.href, { title: l.title, questions: quizOf(l.href) }])))
}
