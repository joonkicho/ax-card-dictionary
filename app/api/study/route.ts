// POST /api/study  — 카드를 뒤집어 뜻을 본 단어를 "오늘 학습"으로 기록합니다.
// 요청 본문: { termId: number }
import { logStudy } from "@/lib/db";

export const runtime = "nodejs"; // SQLite는 Node 환경에서만 동작

export async function POST(req: Request) {
  const { termId } = await req.json();
  await logStudy(Number(termId));
  return Response.json({ ok: true });
}
