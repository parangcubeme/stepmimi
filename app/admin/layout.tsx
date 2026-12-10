import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = { title: { default: `관리자 · ${site.name}`, template: `%s · ${site.name}` }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <header className="site-header">
          <div className="wrap">
            <Link href="/admin" className="brand">{site.name}</Link>
            <nav><Link href="/ko">KO</Link><Link href="/en">EN</Link></nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
