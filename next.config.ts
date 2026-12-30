import type { NextConfig } from "next";

/**
 * The pages live under app/[lang]. Arabic is the site's first language and shows no prefix:
 * /learn/eg/6/math is served by /ar/learn/eg/6/math, and /en/learn/eg/6/math is its English twin.
 */
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  rewrites: async () => [
    { source: "/", destination: "/ar" },
    { source: "/:path((?!api/|_next/|(?:ar|en|fr|de)(?:/|$)).*)", destination: "/ar/:path" },
  ],
  redirects: async () => [
    // The home page opens in the language chosen last time. The cookie is LANG_COOKIE in src/i18n/config.ts.
    { source: "/", has: [{ type: "cookie", key: "nfham-lang", value: "(?<lang>en|fr|de)" }], destination: "/:lang", permanent: false },
    // One address for each page.
    { source: "/ar", destination: "/", permanent: true },
    { source: "/ar/:path*", destination: "/:path*", permanent: true },
    // English is no lesson for a page in English, nor French for one in French.
    { source: "/en/skills/languages/en-:situation", destination: "/en/skills/languages/fr-:situation", permanent: false },
    { source: "/fr/skills/languages/fr-:situation", destination: "/fr/skills/languages/en-:situation", permanent: false },
    // The control panel is in Arabic only.
    { source: "/:lang(en|fr|de)/admin/:path*", destination: "/admin/:path*", permanent: false },
  ],
};

export default nextConfig;
