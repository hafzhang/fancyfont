// Build-time invariant check for the style registry (FR-02, FR-05, T13, T14).
// Run: npm run check:styles
// Exits non-zero if any invariant fails so a duplicate/unsafe default blocks the build.
import { STYLES, DEFAULT_STYLE_IDS, STYLES_BY_ID, CATEGORIES } from "../src/lib/registry.ts";

const EXPECTED = 110;
const EXPECTED_CATEGORY_COUNTS: Record<string, number> = {
  cursive: 10, bold: 10, italic: 9, gothic: 7, bubble: 8, square: 7,
  "double-struck": 6, "small-caps": 6, script: 9, "upside-down": 8,
  fullwidth: 7, glitch: 23,
};
const DEDUP_INPUT = "FancyFont abc XYZ 123";
const UNASSIGNED = /\p{Unassigned}/u;

const errors: string[] = [];
const warn = (m: string) => console.warn("WARN:", m);
const fail = (m: string) => { console.error("FAIL:", m); errors.push(m); };

// 1. Count
if (STYLES.length !== EXPECTED) fail(`expected ${EXPECTED} styles, got ${STYLES.length}`);
else console.log(`OK: ${STYLES.length} styles`);

// 2. Unique IDs
const seen = new Set<string>();
for (const s of STYLES) {
  if (seen.has(s.id)) fail(`duplicate id: ${s.id}`);
  seen.add(s.id);
}
if (!errors.some((e) => e.startsWith("duplicate id"))) console.log("OK: all ids unique");

// 3. STYLES_BY_ID consistency
for (const s of STYLES) {
  if (STYLES_BY_ID[s.id] !== s) fail(`STYLES_BY_ID mismatch for ${s.id}`);
}

// 4. Category counts
for (const cat of CATEGORIES) {
  const n = STYLES.filter((s) => s.category === cat.id).length;
  const exp = EXPECTED_CATEGORY_COUNTS[cat.id];
  if (n !== exp) fail(`category ${cat.id}: expected ${exp}, got ${n}`);
  else console.log(`OK: category ${cat.id} = ${n}`);
}

// 5. Defaults exist and are all safe
const defaultSet = new Set(DEFAULT_STYLE_IDS);
if (defaultSet.size !== 12) fail(`expected 12 default ids, got ${defaultSet.size}`);
for (const id of DEFAULT_STYLE_IDS) {
  const s = STYLES_BY_ID[id];
  if (!s) { fail(`default id not found: ${id}`); continue; }
  if (s.ig !== "safe") fail(`default style ${id} is not safe (${s.ig})`);
}
console.log("OK: default 12 =", DEFAULT_STYLE_IDS.join(", "));

// 6. Every style has a compat tag, every category has a name
for (const s of STYLES) {
  if (!s.ig) fail(`style ${s.id} has no ig tag`);
  if (!s.name) fail(`style ${s.id} has no name`);
  if (!s.sample) fail(`style ${s.id} has empty sample`);
  if (typeof s.sample !== "string" || s.sample.length === 0) fail(`style ${s.id} sample empty`);
}

// 7. No unassigned code points in samples (catches bad mappings / holes)
for (const s of STYLES) {
  if (UNASSIGNED.test(s.sample)) {
    fail(`sample for ${s.id} contains an unassigned code point: ${JSON.stringify(s.sample)}`);
  }
}

// 8. Dedup: no two styles produce identical output on the test string (FR-02)
const groups = new Map<string, string[]>();
for (const s of STYLES) {
  const out = s.convert(DEDUP_INPUT);
  if (UNASSIGNED.test(out)) fail(`output for ${s.id} contains unassigned code point`);
  const key = out;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key)!.push(s.id);
}
let dupGroups = 0;
for (const [out, ids] of groups) {
  if (ids.length > 1) {
    dupGroups++;
    fail(`duplicate output (${ids.length} styles): ${ids.join(", ")} => ${JSON.stringify(out)}`);
  }
}
console.log(`OK: ${groups.size} unique outputs, ${dupGroups} duplicate groups`);

// 9. Letter-style coverage: pure mapping styles must keep a-z length equal (whitelist length-changing ones)
const LENGTH_WHITELIST = new Set([
  "upside-down", "upside-down-caps", "upside-down-digits", "mirrored", "reversed",
  "upside-down-strike", "upside-down-underline", "upside-down-brackets",
  "deco-sparkle", "deco-star", "deco-heart", "deco-arrow", "deco-bracket",
  "deco-corner", "deco-wave", "deco-dot", "deco-plus", "deco-lightning",
  "wide-spaced", "thin-spaced", "roman-numerals", "flag-letters",
]);
const ALPHA = "abcdefghijklmnopqrstuvwxyz";
for (const s of STYLES) {
  if (LENGTH_WHITELIST.has(s.id)) continue;
  const out = s.convert(ALPHA);
  if (Array.from(out).length !== 26) {
    warn(`length changed for ${s.id}: in=26 out=${Array.from(out).length} => ${JSON.stringify(out)}`);
  }
}

// Summary
if (errors.length) {
  console.error(`\n${errors.length} check(s) FAILED`);
  process.exit(1);
}
console.log("\nAll style checks passed.");
