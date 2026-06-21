// POST /api/quiz  — 퀴즈 한 문제의 결과를 기록합니다.
// 요청 본문: { termId: number, correct: boolean }
import { logQuiz } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { termId, correct } = await req.json();
  await logQuiz(Number(termId), Boolean(correct));
  return Response.json({ ok: true });
}
