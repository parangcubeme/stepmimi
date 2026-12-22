import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { isLang, t, type Lang } from "@/lib/i18n";
import { LEVELS, CATEGORIES } from "@/lib/taxonomy";
import PostList from "@/components/PostList";
import Pagination, { paginate } from "@/components/Pagination";

export const dynamic = "force-dynamic";

export default async function Home({ params, searchParams }: { params: Promise<{ lang: string }>; searchParams: Promise<{ page?: string | string[] }> }) {
  const raw = (await params).lang;
  // Unknown first segments such as /favicon.ico land here; answer 404 instead of crashing on t[lang].
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  const d = t[lang];
  const { page, totalPages, items: posts } = paginate(await getAllPosts({ lang }), (await searchParams).page);
  return (
    <>
      <section className="hero">
        <p className="kicker">{d.kicker}</p>
        <h1>{site.name}</h1>
        <p>{d.description}</p>
      </section>
      <section className="levels">
        {LEVELS.map((l) => (
          <Link key={l.slug} href={`/${lang}/level/${l.slug}`} className="level-card">
            <strong>{l.label[lang]}</strong>
            <span>{l.blurb[lang]}</span>
          </Link>
        ))}
      </section>
      <nav className="topics" aria-label={d.topic}>
        {CATEGORIES.map((c) => (
          <Link key={c.slug} href={`/${lang}/topic/${c.slug}`} className="tag ghost">{c.label[lang]}</Link>
        ))}
      </nav>
      <h2 className="section-title">{d.latest}</h2>
      <PostList posts={posts} lang={lang} />
      <Pagination page={page} totalPages={totalPages} basePath={`/${lang}`} prev={lang === "ko" ? "‹ 이전" : "‹ Prev"} next={lang === "ko" ? "다음 ›" : "Next ›"} label={lang === "ko" ? "페이지" : "Pages"} />
    </>
  );
}
