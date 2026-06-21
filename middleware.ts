import { NextResponse, type NextRequest } from "next/server";

// ── 간단한 통행 암호(passcode) 게이트 ──
// - 환경변수 APP_PASSCODE 가 있을 때만 작동합니다. (로컬 개발은 보통 미설정 → 게이트 꺼짐)
// - 올바른 암호를 넣으면 httpOnly 쿠키(ax_gate)가 발급되고, 그 뒤로는 통과합니다.
// - 나중에 회사 템플릿으로 옮기면 better-auth(정식 로그인)로 대체할 거예요.
export function middleware(req: NextRequest) {
  const passcode = process.env.APP_PASSCODE;
  if (!passcode) return NextResponse.next(); // 암호 미설정 → 게이트 비활성

  // 게이트 페이지 자체는 통과시켜야 암호를 입력할 수 있어요
  if (req.nextUrl.pathname.startsWith("/gate")) return NextResponse.next();

  // 올바른 쿠키가 있으면 통과
  if (req.cookies.get("ax_gate")?.value === passcode) return NextResponse.next();

  // 그 외에는 게이트로 보냄
  const url = req.nextUrl.clone();
  url.pathname = "/gate";
  url.search = "";
  return NextResponse.redirect(url);
}

// 정적 자원(_next/...)과 파비콘은 검사에서 제외
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
