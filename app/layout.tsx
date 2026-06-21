import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AX 용어 카드",
  description: "회의 전사본에서 뽑은 AX/AI 용어를 카드와 퀴즈로 학습",
};

// 휴대폰 화면에 맞게 보이도록 하는 설정 (가로폭 = 기기 폭)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#14161E",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
