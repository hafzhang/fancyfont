import { LIVE_PAGES, SITE } from "../lib/content.ts";

export async function GET() {
  const today = new Date().toISOString().slice(0, 10);
  const urls = LIVE_PAGES.map((p) => `${SITE}${p.path}`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
