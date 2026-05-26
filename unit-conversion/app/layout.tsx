import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "美制單位換算 | 給在美國的台灣人",
  description:
    "專為在美國生活、旅遊的台灣人設計的單位換算工具：華氏轉攝氏、英吋英尺英里、磅與台斤、盎司、加侖、坪、英畝、油耗 mpg。輸入即時換算，並附上台灣人看得懂的貼心說明。",
  applicationName: "美制單位換算",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "單位換算",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f1ea",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-Hant-TW">
      <body>{children}</body>
    </html>
  );
}
