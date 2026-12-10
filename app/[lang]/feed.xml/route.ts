import { getAllPosts, postUrl } from "@/lib/posts";
import { site } from "@/lib/site";
import { isLang, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(_: Request, { params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) return new Response("Not found", { status: 404 });
  const posts = (await getAllPosts({ lang })).slice(0, 30);
  const items = posts
    .map((p) => `<item><title>${esc(p.title)}</title><link>${site.url}${postUrl(p)}</link><guid>${site.url}${postUrl(p)}</guid><pubDate>${new Date(p.createdAt).toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`)
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(site.name)} · ${esc(t[lang].tagline)}</title><link>${site.url}/${lang}</link><description>${esc(t[lang].description)}</description><language>${lang === "ko" ? "ko-kr" : "en-us"}</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
