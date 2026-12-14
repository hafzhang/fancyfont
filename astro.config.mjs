import { defineConfig } from "astro/config";

// Static site (SSG). All conversion happens client-side; nothing is server-rendered
// at request time, but every style name + sample is baked into HTML at build time (FR-02/FR-11).
// Canonical origin. Override with SITE_URL at build time; keep in sync with
// SITE in src/lib/content.ts (used for canonical, og:url, sitemap).
const SITE_URL = process.env.SITE_URL || "https://fancyfont-sigma.vercel.app";

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  compressHTML: true,
});
