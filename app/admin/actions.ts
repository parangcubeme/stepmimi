"use server";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { checkCredentials, createSession, destroySession, requireAdmin } from "@/lib/auth";
import { POSTS_TAG, deletePost, getPost, savePost, slugify, type Post } from "@/lib/posts";
import { isLang, type Lang } from "@/lib/i18n";

export async function login(_: string | undefined, form: FormData) {
  const ok = checkCredentials(String(form.get("username") ?? ""), String(form.get("password") ?? ""));
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return "아이디 또는 비밀번호가 맞지 않아요.";
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

function parseRef(v: string): { lang: Lang; slug: string } | null {
  const [l, s] = v.split("/");
  return l && s && isLang(l) ? { lang: l, slug: s } : null;
}

export async function upsertPost(_: string | undefined, form: FormData) {
  await requireAdmin();
  const str = (k: string) => String(form.get(k) ?? "").trim();
  const rawLang = str("lang");
  if (!isLang(rawLang)) return "언어를 골라 주세요.";
  const lang: Lang = rawLang;
  const origLang = str("originalLang");
  const originalSlug = str("originalSlug");
  const title = str("title");
  const slug = slugify(str("slug") || title);

  if (!title) return "제목을 입력해 주세요.";
  if (!slug) return "주소(URL)를 영어 소문자, 숫자, - 로 입력해 주세요. (한글 제목이면 주소를 직접 적어야 해요)";
  if (!process.env.BLOB_READ_WRITE_TOKEN) return "저장소가 연결되지 않았어요 (BLOB_READ_WRITE_TOKEN 없음).";

  const existing = originalSlug && isLang(origLang) ? await getPost(origLang, originalSlug) : null;
  const moved = !existing || existing.lang !== lang || existing.slug !== slug;
  if (moved && (await getPost(lang, slug))) return `/${lang}/posts/${slug} 주소의 글이 이미 있어요.`;

  // Translation pairing: both posts share one translationKey.
  const pairRef = parseRef(str("pair"));
  const pair = pairRef && pairRef.lang !== lang ? await getPost(pairRef.lang, pairRef.slug) : null;
  let translationKey: string | undefined;
  if (pair) translationKey = pair.translationKey || existing?.translationKey || `${pair.lang}-${pair.slug}`;
  else if (existing?.translationKey) translationKey = undefined; // unlinked

  const now = new Date().toISOString();
  const post: Post = {
    lang,
    slug,
    title,
    summary: str("summary"),
    content: String(form.get("content") ?? ""),
    format: form.get("format") === "html" ? "html" : "markdown",
    seoTitle: str("seoTitle") || undefined,
    seoDescription: str("seoDescription") || undefined,
    ogImage: str("ogImage") || undefined,
    level: str("level") || undefined,
    category: str("category") || undefined,
    translationKey,
    published: form.get("published") === "on",
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await savePost(post);
  if (existing && moved) await deletePost(existing.lang, existing.slug);
  if (pair && pair.translationKey !== translationKey) await savePost({ ...pair, translationKey });
  updateTag(POSTS_TAG);
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function removePost(form: FormData) {
  await requireAdmin();
  const lang = String(form.get("lang") ?? "");
  const slug = String(form.get("slug") ?? "");
  if (slug && isLang(lang)) await deletePost(lang, slug);
  updateTag(POSTS_TAG);
  revalidatePath("/", "layout");
  redirect("/admin");
}
