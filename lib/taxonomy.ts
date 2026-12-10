import type { Lang } from "./i18n";

type L = { ko: string; en: string };

// Path: absolute beginner -> reading natural, idiomatic everyday American English.
export const LEVELS: { slug: string; label: L; blurb: L }[] = [
  { slug: "starter", label: { ko: "왕초보", en: "Starter" }, blurb: { ko: "알파벳, 발음, 첫 인사부터.", en: "Letters, sounds and your first hello." } },
  { slug: "beginner", label: { ko: "초급", en: "Beginner" }, blurb: { ko: "기초 문법과 꼭 필요한 문장.", en: "Basic grammar and must-know sentences." } },
  { slug: "intermediate", label: { ko: "중급", en: "Intermediate" }, blurb: { ko: "미국 사람이 실제로 쓰는 표현과 관용구.", en: "Real American expressions and idioms." } },
  { slug: "advanced", label: { ko: "고급", en: "Advanced" }, blurb: { ko: "목표! 원어민의 일상 영어 글을 술술 읽기.", en: "The goal: read natural everyday English with ease." } },
];

export const CATEGORIES: { slug: string; label: L }[] = [
  { slug: "pronunciation", label: { ko: "발음", en: "Pronunciation" } },
  { slug: "grammar", label: { ko: "문법", en: "Grammar" } },
  { slug: "vocabulary", label: { ko: "단어", en: "Vocabulary" } },
  { slug: "idioms", label: { ko: "관용구·일상 표현", en: "Idioms & Everyday English" } },
  { slug: "conversation", label: { ko: "생활 회화", en: "Conversation" } },
  { slug: "reading", label: { ko: "영어 글 읽기", en: "Reading" } },
];

export const levelLabel = (s: string | undefined, l: Lang) => LEVELS.find((x) => x.slug === s)?.label[l] ?? "";
export const categoryLabel = (s: string | undefined, l: Lang) => CATEGORIES.find((x) => x.slug === s)?.label[l] ?? "";
