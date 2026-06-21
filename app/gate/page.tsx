// 통행 암호 입력 화면. 미들웨어가 쿠키 없는 접속을 여기로 보냅니다.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// 폼 제출 시 서버에서 암호를 확인하고, 맞으면 쿠키를 발급한 뒤 홈으로 보냅니다.
async function verify(formData: FormData) {
  "use server";
  const input = String(formData.get("passcode") ?? "");
  const passcode = process.env.APP_PASSCODE;

  if (passcode && input === passcode) {
    const store = await cookies();
    store.set("ax_gate", passcode, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30일
    });
    redirect("/");
  }
  redirect("/gate?error=1");
}

export default async function Gate({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <main className="gate">
      <form action={verify} className="gate-card">
        <h1>AX 용어 카드</h1>
        <p>접속 암호를 입력하세요</p>
        <input name="passcode" type="password" autoFocus placeholder="암호" />
        {error && <div className="gate-err">암호가 올바르지 않아요</div>}
        <button type="submit">들어가기</button>
      </form>
    </main>
  );
}
