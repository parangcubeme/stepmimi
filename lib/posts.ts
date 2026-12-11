import { put, list, del, get } from "@vercel/blob";
import { unstable_cache } from "next/cache";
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

// Every Blob list() counts as an "advanced operation" (Hobby plan: 2,000 a month), and
// reading the store on every page view used up that quota and got the store suspended.
// So all posts are loaded once into the Next.js data cache and re-read only after an
// admin save/delete (updateTag(POSTS_TAG)) or once a day.
export const POSTS_TAG = "posts";

async function readPath(pathname: string): Promise<Post | null> {
  const res = await get(pathname, { access: ACCESS, useCache: false });
  if (!res) return null;
  return JSON.parse(await new Response(res.stream).text()) as Post;
}

const loadAllPosts = unstable_cache(
  async (): Promise<Post[]> => {
    const blobs: { pathname: string }[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
      blobs.push(...page.blobs);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    const posts = await Promise.all(blobs.filter((b) => b.pathname.endsWith(".json")).map((b) => readPath(b.pathname)));
    return posts.filter((p): p is Post => !!p);
  },
  ["all-posts-v1"],
  { tags: [POSTS_TAG], revalidate: 86400 }
);

// Errors are not cached, so a failed read is retried on the next request.
async function allPosts(): Promise<Post[]> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return [];
  try {
    return await loadAllPosts();
  } catch (err) {
    console.error("[posts] failed to load posts from Blob", err);
    return [];
  }
}

export async function getPost(lang: Lang, slug: string): Promise<Post | null> {
  return (await allPosts()).find((p) => p.lang === lang && p.slug === slug) ?? null;
}

export async function getAllPosts(
  opts: { lang?: Lang; includeDrafts?: boolean; level?: string; category?: string } = {}
): Promise<Post[]> {
  return (await allPosts())
    .filter((p) => opts.includeDrafts || p.published)
    .filter((p) => !opts.lang || p.lang === opts.lang)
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
