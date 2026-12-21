import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { notFound } from "next/navigation";
import { Noto_Sans_KR } from "next/font/google";
import { site } from "@/lib/site";
import { LANGS, isLang, locale, t, type Lang } from "@/lib/i18n";
import { LEVELS } from "@/lib/taxonomy";
import GoogleTranslate from "@/components/GoogleTranslate";
import "../globals.css";

const noto = Noto_Sans_KR({ subsets: ["latin"], weight: ["400", "700", "900"], variable: "--font-kr", display: "swap", preload: false });

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const d = t[lang];
  const title = `${site.name} · ${d.tagline}`;
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s · ${site.name}` },
    description: d.description,
    keywords: d.keywords,
    alternates: {
      canonical: `/${lang}`,
      languages: { ko: "/ko", en: "/en", "x-default": "/" },
      types: { "application/rss+xml": [{ url: `/${lang}/feed.xml`, title: `${site.name} RSS` }] },
    },
    openGraph: { type: "website", siteName: site.name, locale: locale(lang), url: `/${lang}`, title, description: d.description },
    twitter: { card: "summary_large_image", title, description: d.description },
    robots: { index: true, follow: true },
    ...(site.googleVerification ? { verification: { google: site.googleVerification } } : {}),
    other: {
      ...(site.adsenseClient ? { "google-adsense-account": site.adsenseClient } : {}),
      ...(site.naverVerification ? { "naver-site-verification": site.naverVerification } : {}),
    },
  };
}

export default async function LangLayout({ children, params }: Props) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const d = t[lang];
  return (
    <html lang={lang} className={noto.variable}>
      <body>
        {site.adsenseClient && (
          <Script async strategy="afterInteractive" crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}`} />
        )}
        <GoogleTranslate pageLanguage={lang} label={lang === "ko" ? "번역" : "Translate"} resetLabel={lang === "ko" ? "원문 보기" : "Original"} placeholder={lang === "ko" ? "언어 선택" : "Language"} />
        <header className="site-header">
          <div className="wrap">
            <Link href={`/${lang}`} className="brand">{site.name}</Link>
            <nav>
              {LEVELS.map((l) => <Link key={l.slug} href={`/${lang}/level/${l.slug}`}>{l.label[lang]}</Link>)}
              <Link href={`/${lang}/about`}>{d.about}</Link>
              <Link href={lang === "ko" ? "/en" : "/ko"} className="lang-switch" hrefLang={lang === "ko" ? "en" : "ko"}>
                {lang === "ko" ? "EN" : "KO"}
              </Link>
            </nav>
          </div>
        </header>
        <main className="wrap">{children}</main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: `${site.url}/${lang}`,
              inLanguage: lang, description: d.description, about: { "@type": "Language", name: "English", alternateName: "en" },
            }),
          }}
        />
        <footer className="site-footer">
          <div className="wrap">© {new Date().getFullYear()} {site.name} · {d.tagline}</div>
        </footer>
      </body>
    </html>
  );
}
