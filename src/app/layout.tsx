import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "我的私域博客",
  description: "随笔、照片、日记与技能文章的个人空间",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
