"use client";
import { useActionState, useCallback, useMemo, useState } from "react";
import { marked } from "marked";
import { upsertPost } from "./actions";
import type { Post } from "@/lib/posts";
import type { Lang } from "@/lib/i18n";
import { LEVELS, CATEGORIES } from "@/lib/taxonomy";
import RichEditor from "./RichEditor";
import SeoFields from "./SeoFields";

export default function PostForm({ post, all, defaultLang = "ko", defaultPair }: { post?: Post; all: Post[]; defaultLang?: Lang; defaultPair?: string }) {
  const [error, action, pending] = useActionState(upsertPost, undefined);
  const initialHTML = useMemo(() => {
    if (!post?.content) return "";
    return post.format === "html" ? post.content : (marked.parse(post.content, { async: false, gfm: true, breaks: true }) as string);
  }, [post]);
  const [content, setContent] = useState(initialHTML);
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState<Lang>(post?.lang ?? defaultLang);
  const onBusy = useCallback((b: boolean) => setBusy(b), []);

  const other: Lang = lang === "ko" ? "en" : "ko";
  const candidates = all.filter((p) => p.lang === other);
  const currentPair = post?.translationKey
    ? all.find((p) => p.lang === other && p.translationKey === post.translationKey)
    : undefined;
  const pairDefault = currentPair ? `${currentPair.lang}/${currentPair.slug}` : defaultPair ?? "";

  return (
    <form action={action} className="form">
      <input type="hidden" name="originalLang" value={post?.lang ?? ""} />
      <input type="hidden" name="originalSlug" value={post?.slug ?? ""} />
      <input type="hidden" name="content" value={content} />
      <input type="hidden" name="format" value="html" />
      <div className="row">
        <label>언어
          <select name="lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="ko">한국어 (/ko, 한국 검색용)</option>
            <option value="en">English (/en, 미국 검색용)</option>
          </select>
        </label>
        <label>번역 연결 (같은 내용의 {other === "en" ? "영어" : "한국어"} 글)
          <select name="pair" defaultValue={pairDefault} key={lang}>
            <option value="">— 없음 —</option>
            {candidates.map((p) => <option key={p.slug} value={`${p.lang}/${p.slug}`}>{p.title}</option>)}
          </select>
        </label>
      </div>
      <label>제목<input name="title" defaultValue={post?.title} required /></label>
      <label>주소 (URL, 영어 소문자·숫자·- 만. 비우면 제목으로 자동)<input name="slug" defaultValue={post?.slug} placeholder="how-to-say-hello" /></label>
      <label>요약<input name="summary" defaultValue={post?.summary} placeholder="홈 화면과 구글 검색에 보이는 한 문장" /></label>
      <div className="row">
        <label>레벨
          <select name="level" defaultValue={post?.level ?? "starter"}>
            <option value="">—</option>
            {LEVELS.map((l) => <option key={l.slug} value={l.slug}>{l.label.ko} · {l.label.en}</option>)}
          </select>
        </label>
        <label>주제
          <select name="category" defaultValue={post?.category ?? ""}>
            <option value="">—</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label.ko} · {c.label.en}</option>)}
          </select>
        </label>
      </div>
      <RichEditor initialHTML={initialHTML} onChange={setContent} onBusyChange={onBusy} />
      <SeoFields post={post} />
      <label className="check"><input type="checkbox" name="published" defaultChecked={post?.published ?? true} /> 공개 (블로그에 보이기)</label>
      {error && <p className="error">{error}</p>}
      <button disabled={pending || busy}>{pending ? "저장 중…" : busy ? "이미지를 먼저 마무리해 주세요…" : "저장"}</button>
    </form>
  );
}
