import type { MetadataRoute } from "next";
import { getAllPosts, postUrl } from "@/lib/posts";
import { site } from "@/lib/site";
import { LANGS } from "@/lib/i18n";
import { LEVELS, CATEGORIES } from "@/lib/taxonomy";

export const dynamic = "force-dynamic";

const both = (path: string) => ({ languages: Object.fromEntries(LANGS.map((l) => [l, `${site.url}/${l}${path}`])) });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  const sections: MetadataRoute.Sitemap = [];
  const fixed: [string, MetadataRoute.Sitemap[number]["changeFrequency"], number][] = [
    ["", "daily", 1],
    ["/about", "monthly", 0.3],
    ...LEVELS.map((l) => [`/level/${l.slug}`, "weekly", 0.6] as [string, "weekly", number]),
    ...CATEGORIES.map((c) => [`/topic/${c.slug}`, "weekly", 0.5] as [string, "weekly", number]),
  ];
  for (const lang of LANGS)
    for (const [p, changeFrequency, priority] of fixed)
      sections.push({ url: `${site.url}/${lang}${p}`, changeFrequency, priority, alternates: both(p) });

  const byKey = new Map<string, typeof posts>();
  for (const p of posts) if (p.translationKey) byKey.set(p.translationKey, [...(byKey.get(p.translationKey) ?? []), p]);

  return [
    ...sections,
    ...posts.map((p) => {
      const group = p.translationKey ? byKey.get(p.translationKey) ?? [] : [];
      return {
        url: `${site.url}${postUrl(p)}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        ...(group.length > 1 ? { alternates: { languages: Object.fromEntries(group.map((g) => [g.lang, `${site.url}${postUrl(g)}`])) } } : {}),
      };
    }),
  ];
}
