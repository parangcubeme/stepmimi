"use client";
import { useRef, useState } from "react";
import type { Post } from "@/lib/posts";
import { uploadImage } from "./ImageUpload";

export default function SeoFields({ post }: { post?: Post }) {
  const [title, setTitle] = useState(post?.seoTitle ?? "");
  const [desc, setDesc] = useState(post?.seoDescription ?? "");
  const [img, setImg] = useState(post?.ogImage ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const filled = !!(title || desc || img);

  return (
    <details className="seo-box" open={filled}>
      <summary>SEO 설정 (선택) · 독자에게는 안 보여요</summary>
      <div className="form">
        <label>
          SEO 제목 <span className="muted">{title.length}/60</span>
          <input name="seoTitle" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={90}
            placeholder="비우면 글 제목 사용. 예: 영어로 인사하는 법 5가지" />
        </label>
        <label>
          검색 설명 <span className="muted">{desc.length}/160</span>
          <textarea name="seoDescription" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={300}
            placeholder="비우면 요약 사용. 구글 검색 결과 제목 아래에 보여요." />
        </label>
        <input type="hidden" name="ogImage" value={img} />
        <div className="label-like">
          공유 이미지 (카톡·X·페이스북 미리보기) <span className="muted">비우면 본문 첫 이미지</span>
          <div className="row">
            {img && <img src={img} alt="" className="og-thumb" />}
            <button type="button" className="secondary" disabled={busy} onClick={() => fileRef.current?.click()}>
              {busy ? "올리는 중…" : img ? "바꾸기" : "이미지 올리기"}
            </button>
            {img && <button type="button" className="link" onClick={() => setImg("")}>삭제</button>}
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; e.target.value = "";
            if (!f) return;
            setBusy(true); setErr("");
            try { setImg(await uploadImage(f)); } catch (x) { setErr(x instanceof Error ? x.message : "Upload failed"); }
            finally { setBusy(false); }
          }} />
          {err && <p className="error">{err}</p>}
        </div>
        <div className="serp">
          <span className="serp-title">{title || post?.title || "글 제목"}</span>
          <span className="serp-desc">{desc || post?.summary || "요약이 여기에 보여요."}</span>
          <span className="muted small">구글 미리보기 (대략)</span>
        </div>
      </div>
    </details>
  );
}
