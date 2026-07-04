import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Run Social — แชร์ทุกเรื่องราวกับคนที่ใช่",
  description:
    "โพสต์ พูดคุย และติดตามสิ่งที่คุณสนใจ ชุมชนที่ออกแบบมาให้เรียบง่ายและเป็นส่วนตัว",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
