# stepmimi · 영어 첫걸음

English lessons for Korean beginners. Bilingual blog (KO `/ko`, EN `/en`) with hreflang, built on Next.js 16 App Router + Vercel Blob.

- `/` redirects to `/ko` for Korean browsers, `/en` otherwise.
- Admin at `/admin` (env `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`). Each post has a language; link a KO and EN post as translations with "번역 연결" so Google sees them as one lesson in two languages.
- Posts are JSON in Blob at `posts/{lang}/{slug}.json`; images at `images/`.
- Optional env: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ADSENSE_CLIENT`, `NEXT_PUBLIC_ADSENSE_SLOT`, `GOOGLE_SITE_VERIFICATION`, `NAVER_SITE_VERIFICATION`.
