import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getAllPosts, getPost } from "@/lib/posts";
import { isLang } from "@/lib/i18n";
import PostForm from "../../../PostForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "글 수정" };

export default async function EditPost({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  await requireAdmin();
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const post = await getPost(lang, slug);
  if (!post) notFound();
  const all = await getAllPosts({ includeDrafts: true });
  return (<div><h1>글 수정</h1><PostForm post={post} all={all} /></div>);
}
