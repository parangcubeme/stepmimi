import type { Metadata } from "next";
import { site } from "@/lib/site";
import { t, type Lang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = (await params).lang as Lang;
  return { title: t[lang].about, alternates: { canonical: `/${lang}/about`, languages: { ko: "/ko/about", en: "/en/about" } } };
}

export default async function About({ params }: Props) {
  const lang = (await params).lang as Lang;
  const d = t[lang];
  return (
    <article className="post">
      <h1>{d.about}</h1>
      <div className="prose">
        <p>{site.name} · {d.tagline}. {d.description}</p>
        {d.aboutBody.map((p, i) => <p key={i}>{p}</p>)}
      </div>
    </article>
  );
}
