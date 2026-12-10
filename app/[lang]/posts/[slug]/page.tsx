import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPost, getTranslations, firstImage, postUrl } from "@/lib/posts";
import { isAdmin } from "@/lib/auth";
import { renderContent } from "@/lib/markdown";
import AdSlot from "@/components/AdSlot";
import { site } from "@/lib/site";
import { PostMeta } from "@/components/PostList";
import { levelLabel, categoryLabel } from "@/lib/taxonomy";
import { locale, t, type Lang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = await getPost(lang as Lang, slug);
  if (!post || !post.published) return {};
  const url = postUrl(post);
  const translations = await getTranslations(post);
  const languages: Record<string, string> = { [post.lang]: url };
  for (const tr of translations) languages[tr.lang] = postUrl(tr);
  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.summary || undefined;
  const image = firstImage(post);
  return {
    title: post.seoTitle ? { absolute: post.seoTitle } : post.title,
    description,
    alternates: { canonical: url, ...(translations.length ? { languages } : {}) },
    openGraph: {
      type: "article", url, title, description, locale: locale(post.lang),
      alternateLocale: translations.map((tr) => locale(tr.lang)),
      publishedTime: post.createdAt, modifiedTime: post.updatedAt, authors: [site.author],
      images: image ? [{ url: image, alt: post.title }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

export default async function PostPage({ params }: Props) {
  const { lang, slug } = await params;
  const post = await getPost(lang as Lang, slug);
  if (!post || (!post.published && !(await isAdmin()))) notFound();
  const d = t[post.lang];
  const translations = await getTranslations(post);
  const img = firstImage(post);
  return (
    <article className="post">
      {!post.published && <p className="badge">{d.draft}</p>}
      <PostMeta post={post} />
      <h1>{post.title}</h1>
      {translations.map((tr) => (
        <p key={tr.lang}><Link href={postUrl(tr)} hrefLang={tr.lang} className="tag ghost">{t[post.lang].alsoIn}</Link></p>
      ))}
      <AdSlot />
      <div className="prose" dangerouslySetInnerHTML={{ __html: renderContent(post.content, post.format) }} />
      <AdSlot />
      <p><Link href={`/${post.lang}`}>{d.allPosts}</Link></p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.seoTitle || post.title,
            description: post.seoDescription || post.summary,
            ...(img ? { image: new URL(img, site.url).toString() } : {}),
            datePublished: post.createdAt,
            dateModified: post.updatedAt,
            inLanguage: post.lang,
            about: { "@type": "Language", name: "English", alternateName: "en" },
            ...(post.level ? { educationalLevel: levelLabel(post.level, post.lang) } : {}),
            ...(post.category ? { articleSection: categoryLabel(post.category, post.lang) } : {}),
            ...(translations.length ? { workTranslation: translations.map((tr) => ({ "@id": `${site.url}${postUrl(tr)}` })) } : {}),
            author: { "@type": "Person", name: site.author },
            mainEntityOfPage: `${site.url}${postUrl(post)}`,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </article>
  );
}
