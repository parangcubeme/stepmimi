"use client";
import { useEffect } from "react";
import { site } from "@/lib/site";

declare global {
  interface Window { adsbygoogle?: unknown[] }
}

export default function AdSlot({ slot = site.adsenseSlot }: { slot?: string }) {
  useEffect(() => {
    if (!site.adsenseClient) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {}
  }, []);

  if (!site.adsenseClient) return null;
  return (
    <div className="ad">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={site.adsenseClient}
        {...(slot ? { "data-ad-slot": slot } : {})}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
