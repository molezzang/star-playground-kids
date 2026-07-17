import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "별별 놀이터 | 어린이 미니게임 20가지",
  description: "끝말잇기, 초성 퀴즈, 로봇 만들기 등 어린이가 안심하고 즐기는 귀여운 미니게임 놀이터입니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
