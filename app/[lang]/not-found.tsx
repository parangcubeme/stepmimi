import Link from "next/link";
export default function NotFound() {
  return (
    <div className="post">
      <h1>페이지를 찾을 수 없어요 · Page not found</h1>
      <p><Link href="/ko">← 홈으로</Link> · <Link href="/en">Home</Link></p>
    </div>
  );
}
