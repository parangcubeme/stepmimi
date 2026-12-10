import { put, list, del, get } from "@vercel/blob";
import type { Lang } from "./i18n";

export type Post = {
  lang: Lang;
  slug: string;
  title: string;
  summary: string;
  content: string; // HTML from the editor
  format?: "html" | "markdown";
  level?: string;
  category?: string;
  translationKey?: string; // posts sharing a key are translations of each other
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

const PREFIX = "posts/";
const ACCESS = (process.env.BLOB_ACCESS === "public" ? "public" : "private") as "public" | "private";
const path = (lang: Lang, slug: string) => `${PREFIX}${lang}/${slug}.json`;

export const postUrl = (p: Pick<Post, "lang" | "slug">) => `/${p.lang}/posts/${p.slug}`;

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function readPath(pathname: string): Promise<Post | null> {
  try {
    const res = await get(pathname, { access: ACCESS, useCache: false });
    if (!res) return null;
    return JSON.parse(await new Response(res.stream).text()) as Post;
  } catch {
    return null;
  }
}

export async function getPost(lang: Lang, slug: string): Promise<Post | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  return readPath(path(lang, slug));
}

export async function getAllPosts(
  opts: { lang?: Lang; includeDrafts?: boolean; level?: string; category?: string } = {}
): Promise<Post[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  const prefix = opts.lang ? `${PREFIX}${opts.lang}/` : PREFIX;
  const blobs: { pathname: string }[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  const posts = await Promise.all(blobs.filter((b) => b.pathname.endsWith(".json")).map((b) => readPath(b.pathname)));
  return posts
    .filter((p): p is Post => !!p && (opts.includeDrafts || p.published))
    .filter((p) => (!opts.level || p.level === opts.level) && (!opts.category || p.category === opts.category))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Published translations of a post in other languages.
export async function getTranslations(post: Post): Promise<Post[]> {
  if (!post.translationKey) return [];
  const all = await getAllPosts();
  return all.filter((p) => p.translationKey === post.translationKey && p.lang !== post.lang);
}

export async function savePost(post: Post) {
  await put(path(post.lang, post.slug), JSON.stringify(post), {
    access: ACCESS,
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 60,
  });
}

export async function deletePost(lang: Lang, slug: string) {
  await del(path(lang, slug));
}

export function firstImage(post: Post): string | undefined {
  if (post.ogImage) return post.ogImage;
  const html = post.content || "";
  const m = html.match(/<img[^>]+src="([^"]+)"/i) || html.match(/!\[[^\]]*\]\(([^)\s]+)/);
  return m?.[1];
}
