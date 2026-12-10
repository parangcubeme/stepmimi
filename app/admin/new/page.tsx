import { requireAdmin } from "@/lib/auth";
import { getAllPosts } from "@/lib/posts";
import PostForm from "../PostForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "새 글" };

export default async function NewPost({ searchParams }: { searchParams: Promise<{ lang?: string; pair?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const all = await getAllPosts({ includeDrafts: true });
  return (<div><h1>새 글</h1><PostForm all={all} defaultLang={sp.lang === "en" ? "en" : "ko"} defaultPair={sp.pair} /></div>);
}
