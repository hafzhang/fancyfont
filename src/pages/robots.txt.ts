import { SITE } from "../lib/content.ts";

// Generated from SITE so the sitemap URL always matches canonical / og:url.
export async function GET() {
  const body = `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
