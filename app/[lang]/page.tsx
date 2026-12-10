import Link from "next/link";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";
import { t, type Lang } from "@/lib/i18n";
import { LEVELS, CATEGORIES } from "@/lib/taxonomy";
import PostList from "@/components/PostList";

export const dynamic = "force-dynamic";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const lang = (await params).lang as Lang;
  const d = t[lang];
  const posts = await getAllPosts({ lang });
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
    </>
  );
}
