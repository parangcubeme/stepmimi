"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    google?: any;
    googleTranslateElementInit?: () => void;
  }
}

// Google Website Translator dropdown, shown in the top bar of every page.
export default function GoogleTranslate({ pageLanguage, label }: { pageLanguage: string; label: string }) {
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
      </div>
    </div>
  );
}
