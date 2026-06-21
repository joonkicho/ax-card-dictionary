// 첫 화면(서버 컴포넌트).
// 여기서 SQLite에서 전체 용어를 읽어와 화면 컴포넌트(AppShell)에 넘겨줍니다.
import AppShell from "@/components/AppShell";
import { getAllTerms } from "@/lib/db";

export const dynamic = "force-dynamic"; // 매 요청마다 DB에서 최신 용어를 읽음

export default async function Home() {
  const terms = await getAllTerms();
  return <AppShell terms={terms} />;
}
