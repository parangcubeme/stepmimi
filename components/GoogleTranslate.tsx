"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

// Google Website Translator dropdown, shown in the top bar of every page.
// Clears Google's translation cookie on every domain variant and reloads the original page.
function resetTranslation() {
  const host = location.hostname;
  const parts = host.split(".");
  const domains = ["", host, "." + host];
  for (let i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."));
  for (const d of domains) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=${d}` : ""}`;
  }
  location.reload();
}

export default function GoogleTranslate({ pageLanguage, label, resetLabel }: { pageLanguage: string; label: string; resetLabel: string }) {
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

  return (
    <div className="translate-bar" translate="no">
      <div className="wrap">
        <span className="translate-label notranslate">🌐 {label}</span>
        <div id="google_translate_element" className="notranslate" suppressHydrationWarning />
        <button type="button" className="translate-reset notranslate" onClick={resetTranslation}>{resetLabel}</button>
      </div>
    </div>
  );
}
