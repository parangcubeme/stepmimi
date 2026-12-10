import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Korean browsers land on /ko, everyone else (incl. Googlebot) on /en.
      { source: "/", has: [{ type: "header", key: "accept-language", value: "\\s*[kK][oO].*" }], destination: "/ko", permanent: false },
      { source: "/", destination: "/en", permanent: false },
    ];
  },
};
export default nextConfig;
