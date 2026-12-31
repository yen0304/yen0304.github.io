import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { list } from "@/lib/content";
import { site } from "@/lib/site";
import "katex/dist/katex.min.css";
import "./fonts/yen-sans.css";
import "./globals.css";

// 還沒有已發表的文章時，導覽、頁尾和 meta 都不放文章和 RSS 入口
const hasPosts = list("posts").length > 0;

export const viewport: Viewport = { themeColor: "#f5f7f6" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s｜${site.title}` },
  description: site.description,
  ...(hasPosts && { alternates: { types: { "application/rss+xml": "/rss.xml" } } }),
  openGraph: { siteName: site.title, locale: "zh_TW", type: "website", images: ["/og.png"] },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <a className="skip" href="#main">跳到內容</a>
        <header className="site-header">
          <Link href="/" className="brand">顏承恩</Link>
          <nav aria-label="主選單">
            <Link href="/#work">經歷</Link>
            <Link href="/#works">系統</Link>
            <Link href="/#projects">作品</Link>
            {hasPosts && <Link href="/blog/">文章</Link>}
            <Link href="/about/">關於</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <p>
            <a href={site.github}>GitHub</a>
            <a href={`mailto:${site.email}`}>Email</a>
            {hasPosts && <a href="/rss.xml">RSS</a>}
          </p>
          <p>© {new Date().getFullYear()} 顏承恩。文章採 CC BY-NC-ND 4.0 授權。</p>
        </footer>
      </body>
    </html>
  );
}
