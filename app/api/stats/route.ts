// GET    /api/stats — 대시보드(기록) 화면에 필요한 통계를 돌려줍니다.
// DELETE /api/stats — 학습 기록을 모두 지웁니다. (지운 뒤 새 통계를 돌려줌)
import { getStats, clearProgress } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic"; // 항상 최신 기록을 계산 (캐시 안 함)

export async function GET() {
  return Response.json(await getStats());
}

export async function DELETE() {
  await clearProgress();
  return Response.json(await getStats());
}
