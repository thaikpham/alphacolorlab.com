import { quizBook } from '@/lib/quizzes'

// Câu hỏi của mọi bài chính, cho trang ôn tập và bài kiểm cuối chặng (lib/quiz.ts loadQuizzes).
// Prerendered at build: nothing here reads request data (Cache Components).
export async function GET() {
  return Response.json(quizBook())
}
