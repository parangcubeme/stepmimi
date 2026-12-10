import Link from "next/link";
import { postUrl, type Post } from "@/lib/posts";
import { levelLabel, categoryLabel } from "@/lib/taxonomy";
import { dateLocale, t, type Lang } from "@/lib/i18n";
import AdSlot from "@/components/AdSlot";

export function PostMeta({ post }: { post: Post }) {
  const l = post.lang;
  return (
    <div className="meta">
      <time dateTime={post.createdAt}>
        {new Date(post.createdAt).toLocaleDateString(dateLocale(l), { year: "numeric", month: "short", day: "numeric" })}
      </time>
      {post.level && <Link href={`/${l}/level/${post.level}`} className="tag">{levelLabel(post.level, l)}</Link>}
      {post.category && <Link href={`/${l}/topic/${post.category}`} className="tag ghost">{categoryLabel(post.category, l)}</Link>}
    </div>
  );
}

export default function PostList({ posts, lang }: { posts: Post[]; lang: Lang }) {
  const d = t[lang];
  if (posts.length === 0) return <p className="muted">{d.noPosts}</p>;
  return (
    <ul className="post-list">
      {posts.map((p, i) => (
        <li key={p.slug}>
          <article>
            <PostMeta post={p} />
            <h2><Link href={postUrl(p)}>{p.title}</Link></h2>
            {p.summary && <p>{p.summary}</p>}
            <Link href={postUrl(p)} className="more">{d.readMore}</Link>
          </article>
          {i === 2 && <AdSlot />}
        </li>
      ))}
    </ul>
  );
}
