// Post-build acceptance verification (PRD §13.2, FR-11, FR-12).
// Reads the built dist/ and checks the real HTML, not the source.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { LIVE_PAGES, SITE } from "../src/lib/content.ts";

const DIST = join(process.cwd(), "dist");
const errors: string[] = [];
const warn = (m: string) => console.warn("WARN:", m);
const fail = (m: string) => { console.error("FAIL:", m); errors.push(m); };
const ok = (m: string) => console.log("OK:", m);

const read = (p: string) => readFileSync(p, "utf8");
const pageFile = (path: string) =>
  path === "/" ? join(DIST, "index.html") : join(DIST, path, "index.html");

function unescape(s: string): string {
  return s
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
}

// Visible text of a fragment: drop script/style, strip tags, collapse whitespace.
function textOf(html: string): string {
  return unescape(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
  ).replace(/\s+/g, " ").trim();
}

function words(s: string): string[] {
  return s.split(/\s+/).filter(Boolean);
}

function scriptContents(html: string): string {
  const out: string[] = [];
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    out.push(m[1] || "", m[2] || "");
  }
  return out.join("\n").toLowerCase();
}

// --- 1. Exact title / description / canonical ---
for (const page of LIVE_PAGES) {
  const file = pageFile(page.path);
  if (!existsSync(file)) { fail(`missing built page: ${file}`); continue; }
  const html = read(file);

  const title = unescape((html.match(/<title>([^<]*)<\/title>/) || [])[1] || "");
  if (title !== page.title) fail(`[${page.slug}] title mismatch: got "${title}"`);

  const desc = unescape((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  if (desc !== page.description) fail(`[${page.slug}] description mismatch`);

  if (title.length > 60) fail(`[${page.slug}] title over 60 chars (${title.length})`);
  if (desc.length < 140 || desc.length > 155) fail(`[${page.slug}] description outside 140-155 (${desc.length})`);

  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (canon !== SITE + page.path) fail(`[${page.slug}] canonical mismatch: ${canon}`);
  if (canon && canon.includes("?")) fail(`[${page.slug}] canonical contains query params`);
}
ok(`all ${LIVE_PAGES.length} pages: exact title/description/canonical, lengths in range`);

// --- 2. Social cards ---
for (const page of LIVE_PAGES) {
  const html = read(pageFile(page.path));
  if (!/property="og:image" content="[^"]+\.png"/.test(html)) fail(`[${page.slug}] missing og:image`);
  if (!/name="twitter:image"/.test(html)) fail(`[${page.slug}] missing twitter:image`);
  if (!/name="twitter:card" content="summary_large_image"/.test(html)) fail(`[${page.slug}] twitter:card not large image`);
}
if (!existsSync(join(DIST, "og-image.png"))) fail(`og-image.png not copied to dist`);
ok(`og:image + twitter:image + summary_large_image on every page`);

// --- 3. Structured data ---
const FORBIDDEN = ["SoftwareApplication", "AggregateRating"];
for (const page of LIVE_PAGES) {
  const html = read(pageFile(page.path));
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => m[1].trim());
  const types = new Set<string>();
  for (const block of blocks) {
    try {
      const t = JSON.parse(block)["@type"];
      if (typeof t === "string") types.add(t);
      else if (Array.isArray(t)) t.forEach((x) => types.add(String(x)));
    } catch { fail(`[${page.slug}] unparseable JSON-LD block`); }
  }
  for (const f of FORBIDDEN) if (types.has(f)) fail(`[${page.slug}] forbidden schema type: ${f}`);
  const missing = page.schemas.filter((t) => !types.has(t));
  if (missing.length) fail(`[${page.slug}] missing schema types: ${missing.join(", ")}`);
  const bc = blocks.find((b) => b.includes("BreadcrumbList"));
  if (bc) {
    const items = (JSON.parse(bc).itemListElement || []).length;
    const want = page.path === "/" ? 2 : 3;
    if (items !== want) fail(`[${page.slug}] breadcrumb levels expected ${want}, got ${items}`);
  }
}
ok(`JSON-LD type sets correct; no forbidden types; breadcrumb depth correct`);

// --- 4. Homepage carries all 110 styles in raw HTML (FR-11) ---
const home = read(join(DIST, "index.html"));
const homeIds = [...home.matchAll(/data-style-id="([^"]+)"/g)].map((m) => m[1]);
if (new Set(homeIds).size !== 110) fail(`home unique style ids: expected 110, got ${new Set(homeIds).size}`);
if (homeIds.length !== 122) fail(`home style cards: expected 122 (12 default + 110), got ${homeIds.length}`);
ok(`homepage SSR contains all 110 unique styles / 122 cards`);

// --- 5. Inner pages use a curated subset, not the full wall ---
const inner = LIVE_PAGES.filter((p) => !p.isSupport && p.path !== "/");
for (const page of inner) {
  const html = read(pageFile(page.path));
  const ids = new Set([...html.matchAll(/data-style-id="([^"]+)"/g)].map((m) => m[1]));
  if (ids.size === 110) fail(`[${page.slug}] still renders all 110 styles`);
  if (ids.size < 30 || ids.size > 45) fail(`[${page.slug}] subset size out of range: ${ids.size}`);
}
ok(`${inner.length} inner pages use a 30-45 style subset`);

// --- 6. Default 12 are all IG safe on the homepage ---
const defaultGrid = home.split("Popular styles")[1]?.split("Show all 110 styles")[0] || "";
const defaultIds = [...defaultGrid.matchAll(/data-style-id="([^"]+)"/g)].map((m) => m[1]);
if (defaultIds.length !== 12) fail(`expected 12 default cards, got ${defaultIds.length}`);
const safeInDefault = (defaultGrid.match(/class="compat safe"/g) || []).length;
if (safeInDefault !== 12) fail(`expected 12 safe default cards, got ${safeInDefault}`);
ok(`default 12 cards present and all tagged "IG safe"`);

// --- 7. Breadcrumb visibility ---
if (/<nav class="breadcrumb"/.test(home)) fail(`homepage renders a visible breadcrumb`);
for (const page of LIVE_PAGES.filter((p) => p.path !== "/")) {
  if (!/<nav class="breadcrumb"/.test(read(pageFile(page.path)))) fail(`[${page.slug}] missing visible breadcrumb`);
}
ok(`breadcrumb: hidden on home, visible on inner pages`);

// --- 8. Bio page: counter + 10 examples ---
const bio = read(join(DIST, "instagram-bio-fonts", "index.html"));
if (!/data-counter/.test(bio)) fail(`bio page missing counter`);
if ((bio.match(/data-example-text/g) || []).length !== 10) fail(`bio page examples != 10`);
ok(`bio page has live counter and 10 examples`);

// --- 9. No duplicated per-card boilerplate (was 122x) ---
const BOILER = "These are real Unicode characters";
for (const page of LIVE_PAGES) {
  const n = (read(pageFile(page.path)).match(new RegExp(BOILER, "g")) || []).length;
  if (n > 1) fail(`[${page.slug}] boilerplate repeated ${n} times`);
}
ok(`per-card boilerplate appears at most once per page`);

// --- 10. Main content length and cross-page uniqueness ---
const proseByPage: Record<string, string> = {};
for (const page of LIVE_PAGES) {
  if (page.isSupport) continue;
  const html = read(pageFile(page.path));
  const body = textOf(html);
  const wc = words(body).length;
  if (wc < 1500 || wc > 3400) fail(`[${page.slug}] word count out of target (${wc})`);
  else ok(`[${page.slug}] ${wc} words`);
  const article = html.match(/<article class="prose">([\s\S]*?)<\/article>/);
  proseByPage[page.slug] = textOf(article ? article[1] : "");
}

function shingles(text: string, n = 5): Set<string> {
  const w = words(text.toLowerCase().replace(/[^a-z0-9\s]/g, " "));
  const out = new Set<string>();
  for (let i = 0; i + n <= w.length; i++) out.add(w.slice(i, i + n).join(" "));
  return out;
}
const slugs = Object.keys(proseByPage);
let worst = 0;
for (let i = 0; i < slugs.length; i++) {
  for (let j = i + 1; j < slugs.length; j++) {
    const a = shingles(proseByPage[slugs[i]]);
    const b = shingles(proseByPage[slugs[j]]);
    let inter = 0;
    for (const s of a) if (b.has(s)) inter++;
    const sim = inter / Math.max(1, Math.min(a.size, b.size));
    if (sim > worst) worst = sim;
    if (sim > 0.2) fail(`similar prose: ${slugs[i]} vs ${slugs[j]} = ${(sim * 100).toFixed(1)}%`);
  }
}
ok(`max pairwise prose similarity ${(worst * 100).toFixed(1)}% (< 20%)`);

// --- 11. Sitemap and robots ---
const sitemap = read(join(DIST, "sitemap.xml"));
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
const expectedLocs = LIVE_PAGES.map((p) => SITE + p.path).sort();
if (JSON.stringify(locs) !== JSON.stringify(expectedLocs)) fail(`sitemap URL set mismatch`);
const lastmods = new Set([...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]));
if (lastmods.size !== 1) fail(`sitemap has ${lastmods.size} distinct lastmod values (should be one pinned date)`);
const robots = read(join(DIST, "robots.txt"));
if (/Disallow:\s*\/\?text/.test(robots)) fail(`robots.txt blocks ?text=`);
if (/#/.test(robots)) fail(`robots.txt still contains comments`);
if (/Allow:\s*\/\*\.(css|js)/.test(robots)) fail(`robots.txt still has redundant asset Allow rules`);
if (!robots.includes("Sitemap: " + SITE + "/sitemap.xml")) fail(`robots.txt missing sitemap reference`);
ok(`sitemap lists ${locs.length} URLs with one pinned lastmod; robots.txt clean`);

// --- 12. JS budget and no third-party scripts ---
const astroDir = join(DIST, "_astro");
const jsFiles = existsSync(astroDir) ? readdirSync(astroDir).filter((f) => f.endsWith(".js")) : [];
let gz = 0;
for (const f of jsFiles) gz += gzipSync(readFileSync(join(astroDir, f))).length;
if (gz > 20 * 1024) fail(`client JS ${(gz / 1024).toFixed(1)}KB gzip exceeds 20KB`);
else ok(`client JS ${(gz / 1024).toFixed(1)}KB gzip (< 20KB)`);

for (const page of LIVE_PAGES) {
  const scripts = scriptContents(read(pageFile(page.path)));
  for (const s of ["googletagmanager", "gtag", "plausible", "adsbygoogle", "doubleclick"]) {
    if (scripts.includes(s)) fail(`[${page.slug}] third-party script present: ${s}`);
  }
}
ok(`no analytics or ad scripts present (week 1-4 clean)`);

if (errors.length) { console.error(`\n${errors.length} verification(s) FAILED`); process.exit(1); }
console.log("\nAll build verifications passed.");
