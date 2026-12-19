import type { Metadata } from "next";
import "./globals.css";

const origin = "https://molezzang.github.io/star-playground-kids";

export function generateMetadata(): Metadata {
  const title = "별별 놀이터 | 컴퓨터와 겨루는 27가지 게임·30단계";
  const description = "승부차기, 농구, 끝말잇기, 오목, 영어 스펠링 등 27가지 게임을 컴퓨터와 겨루며 게임마다 30단계에 도전해 보세요.";

  return {
    title,
    description,
    icons: { icon: `${origin}/favicon.svg` },
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: `${origin}/og.png`, width: 1731, height: 909, alt: "별별 놀이터 — 컴퓨터와 겨루는 27가지 게임, 30단계 도전" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${origin}/og.png`] },
  };
}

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
