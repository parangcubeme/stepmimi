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
    description: "왕초보를 위한 쉬운 영어 공부. 발음, 기초 문법, 꼭 필요한 단어와 생활 회화를 한국어로 쉽게 알려드려요.",
    keywords: ["영어 공부", "왕초보 영어", "기초 영어", "영어 회화", "영어 문법", "영어 단어", "영어 발음", "영어 독학"],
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
      "영어를 처음 시작하는 분들을 위한 블로그예요. 알파벳 소리부터 하루 한 문장 회화까지, 어렵지 않게 차근차근 알려드려요.",
      "이 사이트에는 Google 애드센스 광고가 표시될 수 있으며, Google은 쿠키를 사용해 이전 방문 기록을 바탕으로 광고를 보여줄 수 있어요.",
    ],
  },
  en: {
    langName: "English",
    tagline: "Your first steps in English",
    description: "Simple English lessons for absolute beginners: pronunciation, basic grammar, must-know words and everyday phrases, explained step by step.",
    keywords: ["learn English", "English for beginners", "basic English", "English phrases", "English grammar", "English vocabulary", "English pronunciation", "ESL lessons"],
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
      "This blog is for anyone taking their very first steps in English, especially Korean speakers. From letter sounds to your first real conversations, every lesson is short and simple.",
      "This site may display ads served by Google AdSense. Google uses cookies to serve ads based on prior visits to this and other websites.",
    ],
  },
} satisfies Record<Lang, unknown>;
