import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAllPosts, postUrl } from "@/lib/posts";
import { logout, removePost } from "./actions";
import DeleteButton from "./DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "글 관리" };

export default async function AdminHome() {
  await requireAdmin();
  const posts = await getAllPosts({ includeDrafts: true });
  const storageReady = !!process.env.BLOB_READ_WRITE_TOKEN;
  const keys = new Map<string, Set<string>>();
  for (const p of posts) if (p.translationKey) keys.set(p.translationKey, (keys.get(p.translationKey) ?? new Set()).add(p.lang));
  return (
    <div>
      <div className="admin-bar">
        <h1>글 관리</h1>
        <div className="row">
          <Link href="/admin/new?lang=ko" className="button">+ 한국어 글</Link>
          <Link href="/admin/new?lang=en" className="button">+ English post</Link>
          <form action={logout}><button className="secondary">로그아웃</button></form>
        </div>
      </div>
      {!storageReady && <p className="error">저장소가 연결되지 않았어요. Vercel Blob 저장소를 프로젝트에 연결해 주세요.</p>}
      {posts.length === 0 ? (
        <p className="muted">아직 글이 없어요. 첫 글을 써 보세요!</p>
      ) : (
        <table className="table">
          <thead><tr><th>언어</th><th>제목</th><th>상태</th><th>번역</th><th>날짜</th><th></th></tr></thead>
          <tbody>
            {posts.map((p) => {
              const other = p.lang === "ko" ? "en" : "ko";
              const paired = p.translationKey && keys.get(p.translationKey)?.has(other);
              return (
                <tr key={`${p.lang}/${p.slug}`}>
                  <td><span className="pill">{p.lang.toUpperCase()}</span></td>
                  <td><Link href={postUrl(p)}>{p.title}</Link></td>
                  <td>{p.published ? <span className="pill on">공개</span> : <span className="pill">임시</span>}</td>
                  <td>{paired ? "연결됨" : <Link href={`/admin/new?lang=${other}&pair=${p.lang}/${p.slug}`}>+ {other === "en" ? "영어판" : "한국어판"}</Link>}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString("ko-KR")}</td>
                  <td className="row">
                    <Link href={`/admin/edit/${p.lang}/${p.slug}`}>수정</Link>
                    <form action={removePost}>
                      <input type="hidden" name="lang" value={p.lang} />
                      <input type="hidden" name="slug" value={p.slug} />
                      <DeleteButton />
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
