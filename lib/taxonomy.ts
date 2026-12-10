import type { Lang } from "./i18n";

type L = { ko: string; en: string };

export const LEVELS: { slug: string; label: L; blurb: L }[] = [
  { slug: "starter", label: { ko: "왕초보", en: "Starter" }, blurb: { ko: "알파벳, 발음, 첫 인사부터.", en: "Letters, sounds and your first hello." } },
  { slug: "beginner", label: { ko: "초급", en: "Beginner" }, blurb: { ko: "기초 문법과 꼭 필요한 문장.", en: "Basic grammar and must-know sentences." } },
  { slug: "elementary", label: { ko: "초중급", en: "Elementary" }, blurb: { ko: "생활 회화를 자연스럽게.", en: "Everyday conversation, naturally." } },
];

export const CATEGORIES: { slug: string; label: L }[] = [
  { slug: "pronunciation", label: { ko: "발음", en: "Pronunciation" } },
  { slug: "grammar", label: { ko: "기초 문법", en: "Grammar" } },
  { slug: "vocabulary", label: { ko: "단어", en: "Vocabulary" } },
  { slug: "conversation", label: { ko: "생활 회화", en: "Conversation" } },
  { slug: "expressions", label: { ko: "표현·문화", en: "Expressions & Culture" } },
];

export const levelLabel = (s: string | undefined, l: Lang) => LEVELS.find((x) => x.slug === s)?.label[l] ?? "";
export const categoryLabel = (s: string | undefined, l: Lang) => CATEGORIES.find((x) => x.slug === s)?.label[l] ?? "";
