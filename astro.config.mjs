import { defineConfig } from "astro/config";

// Static site (SSG). All conversion happens client-side; nothing is server-rendered
// at request time, but every style name + sample is baked into HTML at build time (FR-02/FR-11).
export default defineConfig({
  site: "https://fancyfont.io",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
  },
  compressHTML: true,
});
