import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts } from "@/lib/posts";
import { LEVELS } from "@/lib/taxonomy";
import { t, type Lang } from "@/lib/i18n";
import PostList from "@/components/PostList";
import Pagination, { paginate } from "@/components/Pagination";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ lang: string; slug: string }>; searchParams?: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const x = LEVELS.find((v) => v.slug === slug);
  if (!x) return {};
  return {
    title: lang === "ko" ? `${x.label.ko} 영어 강의` : `${x.label.en} English Lessons`,
    description: lang === "ko" ? `${x.label.ko} 영어 공부. ${x.blurb.ko}` : `${x.label.en} English lessons. ${x.blurb.en}`,
    alternates: { canonical: `/${lang}/level/${slug}`, languages: { ko: `/ko/level/${slug}`, en: `/en/level/${slug}` } },
  };
}

export default async function LevelPage({ params, searchParams }: Props) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const x = LEVELS.find((v) => v.slug === slug);
  if (!x) notFound();
  const { page, totalPages, items: posts } = paginate(await getAllPosts({ lang, level: x.slug }), (await searchParams)?.page);
  return (
    <>
      <section className="hero small">
        <p className="kicker">{t[lang].level}</p>
        <h1>{x.label[lang]}</h1>
        <p>{x.blurb[lang]}</p>
      </section>
      <PostList posts={posts} lang={lang} />
      <Pagination page={page} totalPages={totalPages} basePath={`/${lang}/level/${slug}`} prev={lang === "ko" ? "‹ 이전" : "‹ Prev"} next={lang === "ko" ? "다음 ›" : "Next ›"} label={lang === "ko" ? "페이지" : "Pages"} />
    </>
  );
}
