// Post-build acceptance verification (PRD §13.2 T8, FR-11, FR-12).
// Reads the built dist/ and checks the real HTML, not the source.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { PAGES, LIVE_PAGES, SITE, SITE_NAME, type PageSpec } from "../src/lib/content.ts";

const DIST = join(process.cwd(), "dist");
const errors: string[] = [];
const fail = (m: string) => { console.error("FAIL:", m); errors.push(m); };
const ok = (m: string) => console.log("OK:", m);

function read(p: string): string { return readFileSync(p, "utf8"); }
// Decode the few HTML entities Astro emits in attribute/text content so we compare
// the intended string, not its escaped form.
function unescape(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}
// Pull out every <script> tag (src attribute + inline body) — used to scan only
// real scripts, not body prose that happens to mention a provider name.
function scriptContents(html: string): string {
  const out: string[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    out.push(m[1] || ""); // attributes (includes src=)
    out.push(m[2] || ""); // inline body
  }
  return out.join("\n").toLowerCase();
}

// --- 1. Every live page built with exact title / description / canonical ---
for (const page of LIVE_PAGES) {
  const file = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path, "index.html");
  if (!existsSync(file)) { fail(`missing built page: ${file}`); continue; }
  const html = read(file);

  const title = unescape((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  if (title !== page.title) fail(`[${page.slug}] title mismatch: expected "${page.title}", got "${title}"`);

  const desc = unescape((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  if (desc !== page.description) fail(`[${page.slug}] description mismatch`);

  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const expectedCanon = SITE + page.path;
  if (canon !== expectedCanon) fail(`[${page.slug}] canonical mismatch: expected ${expectedCanon}, got ${canon}`);

  // Self-referencing canonical must equal the page's own URL (no param variants)
  if (canon && canon.includes("?")) fail(`[${page.slug}] canonical contains query params`);
}
ok(`all ${LIVE_PAGES.length} live pages have exact title/description/canonical`);

// --- 2. JSON-LD type set matches page.schemas; no forbidden types ---
const FORBIDDEN = ["SoftwareApplication", "AggregateRating"];
for (const page of LIVE_PAGES) {
  const file = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path, "index.html");
  const html = read(file);
  const jsonLdBlocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1].trim());
  const types = new Set<string>();
  for (const block of jsonLdBlocks) {
    try {
      const data = JSON.parse(block);
      const t = data["@type"];
      if (typeof t === "string") types.add(t);
      else if (Array.isArray(t)) t.forEach((x) => types.add(String(x)));
    } catch { fail(`[${page.slug}] unparseable JSON-LD block`); }
  }
  for (const f of FORBIDDEN) if (types.has(f)) fail(`[${page.slug}] forbidden schema type present: ${f}`);
  const expected = new Set(page.schemas);
  const missing = [...expected].filter((t) => !types.has(t));
  if (missing.length) fail(`[${page.slug}] missing schema types: ${missing.join(", ")}`);
  // breadcrumb levels
  const bc = jsonLdBlocks.find((b) => b.includes("BreadcrumbList"));
  if (bc) {
    const items = (JSON.parse(bc).itemListElement || []).length;
    const want = page.path === "/" ? 2 : 3;
    if (items !== want) fail(`[${page.slug}] breadcrumb levels: expected ${want}, got ${items}`);
  }
}
ok(`JSON-LD type sets match per-page schemas; no forbidden types`);

// --- 3. FR-11: tool pages contain all 110 unique style ids in the raw HTML (no JS needed) ---
const toolPages = LIVE_PAGES.filter((p) => !p.isSupport);
for (const page of toolPages) {
  const file = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path, "index.html");
  const html = read(file);
  const ids = [...html.matchAll(/data-style-id="([^"]+)"/g)].map((m) => m[1]);
  const unique = new Set(ids);
  if (unique.size !== 110) fail(`[${page.slug}] expected 110 unique style ids in HTML, got ${unique.size}`);
  // total cards (default 12 + all 110 grouped) should be 122
  if (ids.length !== 122) fail(`[${page.slug}] expected 122 style cards (12 default + 110 grouped), got ${ids.length}`);
}
ok(`all 8 tool pages contain 110 unique style names in raw HTML (FR-11)`);

// --- 4. Default 12 visible cards are all "IG safe" ---
const idx = read(join(DIST, "index.html"));
const defaultGrid = idx.split("Popular styles")[1]?.split("Show all 110 styles")[0] || "";
const defaultCards = [...defaultGrid.matchAll(/data-style-id="([^"]+)"/g)].map((m) => m[1]);
if (defaultCards.length !== 12) fail(`expected 12 default cards, got ${defaultCards.length}`);
const safeInDefault = (defaultGrid.match(/class="compat safe"/g) || []).length;
if (safeInDefault !== 12) fail(`expected all 12 default cards tagged safe, got ${safeInDefault}`);
ok(`default 12 cards all present and all tagged "IG safe"`);

// --- 5. Homepage has no visible breadcrumb; inner pages do ---
const homeNoCrumb = !/<nav class="breadcrumb"/.test(idx);
if (!homeNoCrumb) fail(`homepage renders a visible breadcrumb (PRD §8.4)`);
for (const page of LIVE_PAGES.filter((p) => p.path !== "/")) {
  const file = join(DIST, page.path, "index.html");
  const has = /<nav class="breadcrumb"/.test(read(file));
  if (!has) fail(`[${page.slug}] missing visible breadcrumb`);
}
ok(`breadcrumb visibility: home hidden, inner pages shown`);

// --- 6. Bio page has counter + 10 examples ---
const bio = read(join(DIST, "instagram-bio-fonts", "index.html"));
if (!/data-counter/.test(bio)) fail(`bio page missing counter`);
const examples = (bio.match(/data-example-text/g) || []).length;
if (examples !== 10) fail(`bio page expected 10 examples, got ${examples}`);
ok(`bio page has live counter and 10 ready-made examples`);

// --- 7. Sitemap lists exactly the live pages ---
const sitemap = read(join(DIST, "sitemap.xml"));
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const expectedLocs = LIVE_PAGES.map((p) => SITE + p.path).sort();
const gotLocs = [...locs].sort();
if (JSON.stringify(gotLocs) !== JSON.stringify(expectedLocs)) {
  fail(`sitemap URLs mismatch. missing/extra: ${gotLocs.filter((l) => !expectedLocs.includes(l)).join(",") || "none"}`);
}
ok(`sitemap lists exactly the ${LIVE_PAGES.length} live pages`);

// --- 8. Client JS gzipped size under 20KB (PRD §10) ---
const astroDir = join(DIST, "_astro");
const jsFiles = existsSync(astroDir) ? readdirSync(astroDir).filter((f) => f.endsWith(".js")) : [];
let totalRaw = 0, totalGzip = 0;
for (const f of jsFiles) {
  const buf = readFileSync(join(astroDir, f));
  totalRaw += buf.length;
  totalGzip += gzipSync(buf).length;
}
ok(`client JS: ${jsFiles.length} file(s), ${(totalRaw/1024).toFixed(1)}KB raw, ${(totalGzip/1024).toFixed(1)}KB gzip`);
if (totalGzip > 20 * 1024) fail(`client JS gzip exceeds 20KB budget: ${(totalGzip/1024).toFixed(1)}KB`);

// --- 9. robots.txt does not block ?text= and points to sitemap ---
const robots = read(join(DIST, "robots.txt"));
if (/Disallow:\s*\/\?text/.test(robots)) fail(`robots.txt blocks ?text= (PRD §8.6)`);
if (!robots.includes("Sitemap: " + SITE + "/sitemap.xml")) fail(`robots.txt missing sitemap reference`);
ok(`robots.txt allows ?text= and references sitemap`);

// --- 10. No analytics / ad scripts in first 4 weeks (PRD §3.3) ---
const forbiddenScripts = ["googletagmanager", "gtag", "plausible", "adsbygoogle", "doubleclick"];
for (const page of LIVE_PAGES) {
  const file = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path, "index.html");
  const scripts = scriptContents(read(file));
  for (const s of forbiddenScripts) if (scripts.includes(s)) fail(`[${page.slug}] unexpected third-party script: ${s}`);
}
ok(`no analytics or ad scripts present (week 1–4 clean)`);

if (errors.length) { console.error(`\n${errors.length} verification(s) FAILED`); process.exit(1); }
console.log("\nAll build verifications passed.");
