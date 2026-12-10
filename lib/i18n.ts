export const LANGS = ["ko", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);
export const otherLang = (l: Lang): Lang => (l === "ko" ? "en" : "ko");
export const locale = (l: Lang) => (l === "ko" ? "ko_KR" : "en_US");
export const dateLocale = (l: Lang) => (l === "ko" ? "ko-KR" : "en-US");

export const t = {
  ko: {
    langName: "한국어",
    tagline: "영어 첫걸음",
    description: "왕초보에서 시작해 메시지 성경(The Message)을 영어로 읽는 날까지. 발음, 문법, 단어, 미국식 관용구를 한국어로 쉽게 알려드려요.",
    keywords: ["영어 공부", "왕초보 영어", "기초 영어", "영어 성경", "메시지 성경", "The Message", "영어 관용구", "영어 회화", "영어 문법", "영어 독학"],
    kicker: "English · 영어 첫걸음",
    latest: "최신 강의",
    readMore: "강의 보기 →",
    allPosts: "← 전체 글",
    noPosts: "아직 강의가 없어요. 곧 올라와요!",
    level: "레벨",
    topic: "주제",
    about: "소개",
    draft: "임시 저장 (나만 보여요)",
    alsoIn: "English version",
    notFound: "페이지를 찾을 수 없어요",
    home: "← 홈으로",
    aboutBody: [
      "영어를 처음 시작하는 분들을 위한 블로그예요. 목표는 하나, 유진 피터슨의 메시지 성경(The Message)을 영어로 읽고 이해하는 것이에요. 알파벳 소리부터 미국 사람들이 일상에서 쓰는 표현과 관용구까지, 차근차근 함께 가요.",
      "이 사이트에는 Google 애드센스 광고가 표시될 수 있으며, Google은 쿠키를 사용해 이전 방문 기록을 바탕으로 광고를 보여줄 수 있어요.",
    ],
  },
  en: {
    langName: "English",
    tagline: "Your first steps in English",
    description: "From your very first English words to reading The Message, Eugene Peterson's Bible in everyday American English. Pronunciation, grammar, vocabulary and idioms, step by step.",
    keywords: ["learn English", "English for beginners", "ESL lessons", "The Message Bible", "Bible English", "American idioms", "English grammar", "English vocabulary", "English for Korean speakers"],
    kicker: "English for beginners",
    latest: "Latest lessons",
    readMore: "Read lesson →",
    allPosts: "← All posts",
    noPosts: "No lessons yet. Check back soon!",
    level: "Level",
    topic: "Topic",
    about: "About",
    draft: "Draft (only visible to you)",
    alsoIn: "한국어로 보기",
    notFound: "Page not found",
    home: "← Back home",
    aboutBody: [
      "This blog is for anyone taking their very first steps in English, especially Korean speakers. The goal: read and understand The Message, Eugene Peterson's Bible paraphrase in plain, everyday American English. Every lesson is short and simple.",
      "This site may display ads served by Google AdSense. Google uses cookies to serve ads based on prior visits to this and other websites.",
    ],
  },
} satisfies Record<Lang, unknown>;
