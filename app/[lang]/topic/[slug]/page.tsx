import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllPosts } from "@/lib/posts";
import { CATEGORIES } from "@/lib/taxonomy";
import { t, type Lang } from "@/lib/i18n";
import PostList from "@/components/PostList";
import Pagination, { paginate } from "@/components/Pagination";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ lang: string; slug: string }>; searchParams?: Promise<{ page?: string | string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const c = CATEGORIES.find((v) => v.slug === slug);
  if (!c) return {};
  return {
    title: lang === "ko" ? `영어 ${c.label.ko} 강의` : `English ${c.label.en} Lessons`,
    description: lang === "ko" ? `왕초보도 쉽게 배우는 영어 ${c.label.ko}.` : `Learn English ${c.label.en.toLowerCase()} with short, simple lessons.`,
    alternates: { canonical: `/${lang}/topic/${slug}`, languages: { ko: `/ko/topic/${slug}`, en: `/en/topic/${slug}` } },
  };
}

export default async function TopicPage({ params, searchParams }: Props) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  const c = CATEGORIES.find((v) => v.slug === slug);
  if (!c) notFound();
  const { page, totalPages, items: posts } = paginate(await getAllPosts({ lang, category: c.slug }), (await searchParams)?.page);
  return (
    <>
      <section className="hero small">
        <p className="kicker">{t[lang].topic}</p>
        <h1>{c.label[lang]}</h1>
      </section>
      <PostList posts={posts} lang={lang} />
      <Pagination page={page} totalPages={totalPages} basePath={`/${lang}/topic/${slug}`} prev={lang === "ko" ? "‹ 이전" : "‹ Prev"} next={lang === "ko" ? "다음 ›" : "Next ›"} label={lang === "ko" ? "페이지" : "Pages"} />
    </>
  );
}
