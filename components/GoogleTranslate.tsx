"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

// Languages offered in the site's own picker, one per row (native name first).
// Google's dropdown stays hidden: it only applies the translation chosen here.
const LANGUAGES: [code: string, native: string, english: string][] = [
  ["ko", "한국어", "Korean"],
  ["en", "English", "English"],
  ["lo", "ລາວ", "Lao"],
  ["km", "ខ្មែរ", "Khmer"],
  ["vi", "Tiếng Việt", "Vietnamese"],
  ["th", "ไทย", "Thai"],
  ["id", "Bahasa Indonesia", "Indonesian"],
  ["tl", "Filipino", "Filipino"],
  ["ms", "Bahasa Melayu", "Malay"],
  ["my", "မြန်မာ", "Burmese"],
  ["ne", "नेपाली", "Nepali"],
  ["hi", "हिन्दी", "Hindi"],
  ["bn", "বাংলা", "Bengali"],
  ["zh-CN", "简体中文", "Chinese (Simplified)"],
  ["zh-TW", "繁體中文", "Chinese (Traditional)"],
  ["ja", "日本語", "Japanese"],
  ["uz", "Oʻzbekcha", "Uzbek"],
  ["kk", "Қазақша", "Kazakh"],
  ["ky", "Кыргызча", "Kyrgyz"],
  ["mn", "Монгол", "Mongolian"],
  ["ru", "Русский", "Russian"],
  ["uk", "Українська", "Ukrainian"],
  ["ar", "العربية", "Arabic"],
  ["fa", "فارسی", "Persian"],
  ["ur", "اردو", "Urdu"],
  ["tr", "Türkçe", "Turkish"],
  ["de", "Deutsch", "German"],
  ["fr", "Français", "French"],
  ["es", "Español", "Spanish"],
  ["pt", "Português", "Portuguese"],
  ["it", "Italiano", "Italian"],
  ["nl", "Nederlands", "Dutch"],
  ["pl", "Polski", "Polish"],
  ["sv", "Svenska", "Swedish"],
  ["iw", "עברית", "Hebrew"],
  ["ta", "தமிழ்", "Tamil"],
  ["te", "తెలుగు", "Telugu"],
  ["si", "සිංහල", "Sinhala"],
  ["sw", "Kiswahili", "Swahili"],
];

function cookieDomains() {
  const host = location.hostname;
  const parts = host.split(".");
  const domains = ["", host, "." + host];
  for (let i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."));
  return domains;
}

// Clears Google's translation cookie on every domain variant and reloads the original page.
function resetTranslation() {
  for (const d of cookieDomains()) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
  }
  location.reload();
}

// Sets Google's translation cookie for the chosen language and reloads.
function translateTo(from: string, to: string) {
  for (const d of cookieDomains()) {
    document.cookie = `googtrans=/${from}/${to}; path=/${d ? `; domain=${d}` : ""}`;
  }
  location.reload();
}

function currentLanguage() {
  const m = document.cookie.match(/(?:^|;\s*)googtrans=([^;]*)/);
  if (!m) return "";
  const parts = decodeURIComponent(m[1]).split("/");
  return parts.length >= 3 ? parts[2] : "";
}

export default function GoogleTranslate({ pageLanguage, label, resetLabel, placeholder = "Language" }: { pageLanguage: string; label: string; resetLabel: string; placeholder?: string }) {
  const [lang, setLang] = useState("");

  useEffect(() => {
    setLang(currentLanguage());
  }, []);

  useEffect(() => {
    const init = () => {
      const el = document.getElementById("google_translate_element");
      if (!el || el.childElementCount > 0 || !window.google?.translate?.TranslateElement) return;
      new window.google.translate.TranslateElement(
        { pageLanguage, autoDisplay: false, layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE },
        "google_translate_element",
      );
    };
    window.googleTranslateElementInit = init;
    if (window.google?.translate?.TranslateElement) {
      init();
    } else if (!document.getElementById("google-translate-script")) {
      const s = document.createElement("script");
      s.id = "google-translate-script";
      s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
      s.async = true;
      document.body.appendChild(s);
    }
  }, [pageLanguage]);

  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const onDown = (e: PointerEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    listRef.current?.querySelector<HTMLElement>("[aria-selected=true], button")?.scrollIntoView({ block: "nearest" });
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [open]);

  const current = LANGUAGES.find(([code]) => code === lang);
  const choices = LANGUAGES.filter(([code]) => code !== pageLanguage);

  return (
    <div className="translate-bar" translate="no">
      <div className="wrap">
        <div id="google_translate_element" className="notranslate" suppressHydrationWarning />
        <div className="lang-picker notranslate" ref={boxRef}>
          <button
            type="button"
            className="lang-trigger"
            aria-haspopup="listbox"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true">🌐</span>
            <span className="lang-trigger-text">{current ? current[1] : lang || placeholder}</span>
            <span className="lang-caret" aria-hidden="true">▾</span>
          </button>
          {open && (
            <>
              <div className="lang-backdrop" aria-hidden="true" />
              <div className="lang-panel">
                <div className="lang-panel-head">
                  <strong>{label}</strong>
                  <button type="button" className="lang-close" aria-label="Close" onClick={() => setOpen(false)}>✕</button>
                </div>
                <ul className="lang-list" role="listbox" aria-label={placeholder} ref={listRef}>
                  {lang && (
                    <li>
                      <button type="button" className="lang-option lang-original" onClick={resetTranslation}>
                        <span className="lang-native">↺ {resetLabel}</span>
                      </button>
                    </li>
                  )}
                  {choices.map(([code, native, english]) => (
                    <li key={code} role="option" aria-selected={code === lang}>
                      <button
                        type="button"
                        className="lang-option"
                        onClick={() => { setOpen(false); if (code !== lang) translateTo(pageLanguage, code); }}
                      >
                        <span className="lang-native">{native}</span>
                        <span className="lang-english">{english}</span>
                        {code === lang && <span className="lang-check" aria-hidden="true">✓</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
