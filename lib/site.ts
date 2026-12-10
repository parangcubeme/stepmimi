const rawUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000";

export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME ?? "stepmimi",
  url: rawUrl.replace(/\/$/, ""),
  author: process.env.NEXT_PUBLIC_AUTHOR_NAME ?? "Eden",
  adsenseClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? "", // e.g. ca-pub-1234567890123456
  adsenseSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "",
  googleVerification: process.env.GOOGLE_SITE_VERIFICATION ?? "", // Search Console HTML-tag content
  naverVerification: process.env.NAVER_SITE_VERIFICATION ?? "", // Naver Search Advisor meta content
};
