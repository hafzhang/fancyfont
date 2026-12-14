// Single source of truth for page metadata, FAQs and the internal-link matrix.
// Titles / descriptions / H1s are copied verbatim from PRD §8.2 — do not reword.
import type { CategoryId } from "./registry.ts";
import { STYLES } from "./registry.ts";

export type SchemaType =
  | "WebApplication"
  | "FAQPage"
  | "HowTo"
  | "BreadcrumbList"
  | "WebSite"
  | "Organization";

export interface FaqItem { q: string; a: string; }

export interface PageLink { href: string; keyword: string; }

export interface PageSpec {
  slug: string;          // filename without extension, e.g. "instagram-bio-fonts"
  path: string;          // canonical path with trailing slash, e.g. "/instagram-bio-fonts/"
  keyword: string;       // target keyword, used as link anchor text
  title: string;
  description: string;
  h1: string;
  breadcrumb: { name: string; path: string }[];
  schemas: SchemaType[];
  defaultStyles: string[];
  enableCounter: boolean;
  enableExamples: boolean;
  faq: FaqItem[];
  links: PageLink[];
  isSupport?: boolean;
}

// Canonical origin. Override at build time with SITE_URL once the custom domain is
// bound (e.g. SITE_URL=https://fancyfont.io npm run build) — never ship a canonical
// that points at a domain you do not own.
export const SITE = process.env.SITE_URL || "https://fancyfont.io";
export const SITE_NAME = "FancyFont";
// Update manually only when page content actually changes — a lastmod that moves on
// every build is ignored by crawlers.
export const SITEMAP_LASTMOD = "2026-12-14";

// All 8 tool pages share the same 12 safe defaults (PRD §6.2).
const DEFAULTS = [
  "script", "bold-serif", "italic-serif", "fraktur", "circled",
  "double-struck", "small-caps", "superscript", "upside-down",
  "deco-sparkle", "deco-bracket", "fullwidth",
];

// Inner pages show only a relevance-filtered subset (36 cards) instead of all 110,
// so each page can carry its own content. Safe styles are preferred within a quota.
function pickByCategory(quota: Partial<Record<CategoryId, number>>): string[] {
  const out: string[] = [];
  for (const [cat, n] of Object.entries(quota)) {
    const pool = STYLES
      .filter((s) => s.category === (cat as CategoryId))
      .sort((a, b) => (a.ig === "safe" ? 0 : 1) - (b.ig === "safe" ? 0 : 1));
    out.push(...pool.slice(0, n).map((s) => s.id));
  }
  return out;
}

export const SUBSET_BY_PAGE: Record<string, string[]> = {
  "instagram-fonts": pickByCategory({
    cursive: 6, bold: 5, bubble: 5, "small-caps": 4, fullwidth: 4,
    italic: 3, gothic: 3, "double-struck": 3, square: 3,
  }),
  "instagram-bio-fonts": pickByCategory({
    cursive: 7, "small-caps": 5, bold: 4, bubble: 4, fullwidth: 4,
    gothic: 3, "double-struck": 3, italic: 3, square: 3,
  }),
  "instagram-caption-fonts": pickByCategory({
    bold: 6, cursive: 6, italic: 4, "double-struck": 4, "small-caps": 4,
    gothic: 3, fullwidth: 3, bubble: 3, square: 3,
  }),
  "fonts-for-discord": pickByCategory({
    bold: 6, cursive: 5, "double-struck": 5, "small-caps": 5,
    italic: 3, gothic: 3, bubble: 3, square: 3, fullwidth: 3,
  }),
  "fancy-font": pickByCategory({
    cursive: 5, bold: 5, italic: 4, gothic: 4, bubble: 4,
    square: 3, "double-struck": 3, "small-caps": 3, fullwidth: 3, "upside-down": 2,
  }),
  "fancy-font-generator": pickByCategory({
    cursive: 4, bold: 4, italic: 3, gothic: 3, bubble: 3, square: 3,
    "double-struck": 3, "small-caps": 3, script: 3, "upside-down": 2,
    fullwidth: 3, glitch: 2,
  }),
  "fonts-copy-paste": pickByCategory({
    bold: 5, "small-caps": 5, "double-struck": 5, cursive: 4, italic: 4,
    fullwidth: 4, bubble: 3, square: 3, gothic: 3,
  }),
};

const BC_HOME = [{ name: "Home", path: "/" }];

// ----- FAQ banks (original copy, 40–80 words each) -----
const FAQ_HOME: FaqItem[] = [
  { q: "What is a font changer?", a: "A font changer turns the letters you type into stylized Unicode characters that look like different fonts — cursive, bold, gothic, bubble and more. Because they are real text characters, not images, you can paste them anywhere regular text goes, like an Instagram bio or a Discord nickname, without installing anything." },
  { q: "How do I copy and paste these fonts?", a: "Type your text in the box at the top of the page. Every style updates instantly. Find the one you like and click the Copy button on its card — the button reads 'Copied!' for two seconds. Then switch to Instagram, Discord or any app and paste. That is the whole flow." },
  { q: "Do these fonts work on Instagram?", a: "Most do. Styles built from the mathematical alphanumeric Unicode block, fullwidth characters and small capitals display reliably in bios, captions, stories and comments. Each card shows an 'IG safe' or 'IG may filter' tag so you know before you paste. Styles with many combining marks are the ones most likely to be stripped." },
  { q: "Why do some styles disappear after I paste them?", a: "Instagram and other apps sanitize text when you save. Combining-heavy styles (glitch, strikethrough, dense zalgo) are often filtered out because they look like corruption to the platform's text engine. If a style vanishes, pick one tagged 'IG safe' — those are built from stable Unicode ranges and survive pasting far more often." },
  { q: "Can I use these fonts in my username or handle?", a: "Usually not. Most platforms restrict usernames and handles to basic ASCII letters and numbers, so fancy characters get rejected on signup or silently removed. These styles work best in display fields like bios, nicknames, captions and status text, where non-ASCII is allowed." },
  { q: "Is FancyFont free?", a: "Yes. Every style, the converter, copying and your saved favorites are all free with no sign-up and no usage limit. There is no paid tier and we never ask for an account. The site is supported by optional, clearly labeled ads that appear only after the first screen." },
  { q: "Do I need to install anything?", a: "No. The conversion runs entirely in your browser using Unicode mapping — nothing is downloaded, uploaded or installed. You do not need a font file, a browser extension or an app. Open the page, type, copy and you are done." },
  { q: "Will the text still be readable by screen readers?", a: "Fancy characters are still read by screen readers, but the pronunciation can be less reliable than plain text because assistive software interprets mathematical and stylized Unicode blocks differently. For content that must be perfectly accessible, keep plain text for the important words and use fancy styles for decoration." },
  { q: "Does it work on iPhone and Android?", a: "Yes. The tool and all 110 styles work in mobile Safari and Chrome on iOS and Android. The input field keeps a 16px font size so iOS does not zoom the page, and the copy buttons have 44px tap targets. Your favorites and recent styles are stored locally on the device." },
];

const FAQ_IG: FaqItem[] = [
  { q: "Which fancy fonts survive on Instagram?", a: "Styles from the mathematical alphanumeric Unicode block, fullwidth characters and small capitals are the most reliable — they display consistently in bios, captions, comments and stories. Every card on this page is tagged 'IG safe' or 'IG may filter', so you can pick a stable style before you paste." },
  { q: "Do fancy fonts work in Instagram captions?", a: "Yes, captions accept Unicode text well. The safest approach is to convert only the word or phrase you want to emphasize and leave the rest plain, so the caption stays readable and the first three lines — the only part shown before 'more' — have impact." },
  { q: "Why did my bio text disappear after saving?", a: "Instagram strips text it reads as malformed, especially styles stacked with combining marks like glitch or dense strikethrough. If a bio clears after you save, reopen it and swap to a style tagged 'IG safe'. Mathematical cursive, bold and gothic blocks are rarely removed." },
  { q: "How many characters can an Instagram bio be?", a: "An Instagram bio has a 150-character limit. The count uses Unicode code points, so one emoji counts as one character even though it is stored as more data. On the instagram bio fonts page we show a live counter so you never go over while styling." },
  { q: "Should I put hashtags in fancy fonts?", a: "No. Keep hashtags as plain ASCII text so they remain clickable and searchable. Fancy characters break hashtag linking and discovery. Convert the words around your hashtags instead, and leave the tags themselves untouched." },
  { q: "Do fancy fonts show the same on iOS and Android?", a: "Mostly yes, but rendering depends on each device's system font, which is set by the manufacturer. A style can look slightly different on a Samsung phone versus an iPhone. If exact appearance matters, preview on the device your audience uses most before publishing." },
];

const FAQ_DISCORD: FaqItem[] = [
  { q: "Can I use fancy fonts in my Discord nickname?", a: "Yes — Discord nicknames accept Unicode characters, so cursive, bold, gothic and bubble styles all work. Keep in mind Discord enforces a length limit on nicknames, and extremely long styled names get truncated in the member list on mobile." },
  { q: "What is the Discord nickname character limit?", a: "Tested on a fresh server: desktop accepted up to 32 characters for a display nickname, while the mobile member list visibly truncated anything past roughly 22 characters. Last verified 2026-12-11. Channel and server names have separate, shorter limits that also truncate on mobile." },
  { q: "Do Discord fonts look the same on mobile and desktop?", a: "No — that is the main thing to check. The Discord desktop app renders a wider range of Unicode glyphs than the mobile apps, so a nickname that looks crisp on desktop can show as boxes or fall back to plain letters on a phone. Preview on mobile before committing." },
  { q: "Can I use glitch or zalgo text in Discord?", a: "Technically yes, but heavily stacked combining marks can break alignment in the chat list and may render as broken characters on some devices. For nicknames stick to 'IG safe' tagged styles — they are built from stable Unicode ranges and display consistently everywhere." },
  { q: "Why does my Discord name look different in voice channels?", a: "The voice-channel panel uses smaller text and a different layout than the member list, so long or highly stylized names wrap or truncate differently. Shorter names in bold or cursive hold up best across the server list, member list and voice panel." },
];

const FAQ_FANCY: FaqItem[] = [
  { q: "How many fancy font styles are there?", a: "There are 110 styles, grouped into 12 categories: cursive, bold, italic, gothic, bubble, square, double-struck, small caps, super and sub script, upside down, fullwidth, and glitch and symbols. Every style is rendered in the page HTML, so you can browse all of them even with JavaScript turned off." },
  { q: "What is the difference between cursive and script styles?", a: "On this site both come from Unicode's mathematical script block. 'Script' is the standard handwritten form; 'Bold Script' is the heavier weight. They are popular for Instagram bios because they read as elegant without needing a custom font installed." },
  { q: "Are gothic and fraktur fonts the same thing?", a: "Here 'Gothic' uses the mathematical fraktur block — a blackletter, old-english style. It is high on visual impact but lower on readability for long text, so it works best for short names and single words rather than full sentences." },
  { q: "What does 'double-struck' mean?", a: "Double-struck (also called blackboard bold or outline) is the style with an outlined, double-line look — commonly used for the set-of-real-numbers ℝ symbol. It reads as minimal and academic and renders very reliably because it is a standard, stable Unicode block." },
  { q: "How do I pick the right style for my text?", a: "Start with readability: short words can carry bold or gothic, longer phrases stay cleaner in cursive or small caps. For usernames and bios, choose a style tagged 'IG safe'. For jokes and attention, upside down or a light sparkle frame works without hurting readability too much." },
];

const FAQ_GEN: FaqItem[] = [
  { q: "How does the fancy font generator work?", a: "Type any text into the input box at the top. The generator maps each letter through Unicode character sets — mathematical bold, script, fraktur, circled and so on — and shows the result in every style at once. It all happens in your browser, so there is no upload and no waiting." },
  { q: "The copy button did not copy my text. What now?", a: "On older browsers or non-secure connections the clipboard API can fail. The button first tries the modern clipboard API, then falls back to a hidden text field and the classic copy command. If both fail, the output text stays selected so you can long-press (mobile) or press Ctrl+C (desktop) to copy it manually." },
  { q: "Is this a font I download and install?", a: "No. A generator like this does not install a font file. It converts your letters into Unicode characters that already exist on every device, so the styled text appears without anyone needing to install anything. That is why it works inside apps that do not let you change fonts." },
  { q: "Can I generate fonts for languages other than English?", a: "The converter maps the 26 Latin letters (a–z, A–Z) and digits 0–9. Letters from other scripts — Chinese, Japanese, Korean, Arabic, Cyrillic — pass through unchanged, so you can mix them in and the Latin parts will still convert. Emoji are also left intact." },
  { q: "Is there a character limit on the input?", a: "The input accepts up to 2200 Unicode code points, counted properly so that one emoji equals one character. If you paste more, the extra is trimmed and the counter turns red. This keeps conversion instant even on lower-end phones." },
];

const FAQ_COPY: FaqItem[] = [
  { q: "Why does the pasted text look different in some apps?", a: "When you copy, the clipboard can carry both plain text and a rich-text version. Some apps paste the rich version (with the original font) instead of the plain Unicode characters, so the styling appears to change. Pasting as plain text, or using the app's 'paste without formatting' option, usually fixes it." },
  { q: "How do I copy on an iPhone?", a: "Tap the Copy button on any style card — the site writes the text to your clipboard. Then long-press in the target app and choose Paste. If the button does not work, tap the output text to select it and use the iOS share / copy menu that appears above the selection." },
  { q: "Does it work on Android keyboards?", a: "Yes. The tool listens to the input event, so text entered through any Android keyboard — Gboard, Samsung Keyboard, SwiftKey — converts the same way. We do not intercept keystrokes, so autocorrect and gesture typing keep working normally." },
  { q: "Why do some apps reject the characters?", a: "A few apps and form fields restrict input to basic ASCII, especially usernames, handles and search boxes. In those fields fancy Unicode characters are rejected or stripped. The styles are intended for display text — bios, nicknames, captions and statuses — where non-ASCII is allowed." },
  { q: "Can I copy more than one style at a time?", a: "Each Copy button copies one style. To combine styles, copy the first, paste it where you need it, then come back and copy the second — mixing them in your target app. The favorites and recent list at the top keeps the styles you use most one click away." },
];

const FAQ_BIO: FaqItem[] = [
  { q: "How is the 150-character Instagram bio limit counted?", a: "Instagram counts Unicode code points, so one emoji counts as one character even though it is stored as more data. The counter on this page uses the same method — Array.from() — so the number you see matches what Instagram will accept. Newlines also count as one character each." },
  { q: "Do line breaks count toward the 150 limit?", a: "Yes, each line break counts as one character. That means a multi-line bio has fewer characters available for words than a single-line one. Plan two or three short lines and keep the total, including breaks, at or below 150." },
  { q: "Why does my styled bio get cleared when I save?", a: "Instagram filters out text it reads as corrupted, usually styles dense with combining marks like glitch or heavy strikethrough. The ready-made examples on this page only use 'IG safe' styles, and each one is kept under 150 characters, so they save reliably." },
  { q: "Can I put a link in my Instagram bio with fancy text?", a: "The link field is separate and must be a plain URL. Fancy text belongs in the bio text field above or below the link. Keep the link itself as a normal https address so it stays tappable, and style the descriptive words around it." },
  { q: "How do I make my bio look good with only 150 characters?", a: "Pick one focal word to style, keep the rest plain, use one or two line breaks for shape, and add a single decorative symbol rather than several. The 10 examples on this page show minimalist, two-line, emoji and call-to-action layouts you can copy and adapt." },
];

const FAQ_CAPTION: FaqItem[] = [
  { q: "How long can an Instagram caption be?", a: "Instagram captions allow up to 2,200 characters, but only the first three lines show in the feed before the 'more' cut. That makes the opening three lines the most important part — put your styled hook there and let the rest of the caption unfold after the tap." },
  { q: "Should I write my whole caption in fancy fonts?", a: "Usually not. Long runs of stylized text get harder to read and can look like spam. Convert only the hook word or phrase in the first three lines, then keep the body plain. This keeps your caption accessible and lets the styled part stand out." },
  { q: "Can I use fancy fonts in hashtags?", a: "No — leave hashtags as plain text. Stylized characters break hashtag linking and discovery, so your tag will not be clickable or searchable. Convert the words around your hashtags and keep the tags themselves as normal lowercase letters." },
  { q: "How do I style just part of my caption?", a: "Type the word or phrase you want to emphasize into the converter, copy the styled version, and paste it into your caption in place of the plain word. You can do this for multiple phrases separately; the rest of the caption stays as normal text." },
  { q: "Will the first three lines keep their line breaks?", a: "Yes — line breaks you add are preserved, but Instagram collapses consecutive blank lines in some views. Use a single line break between your hook and the next line, and keep the styled text within the first three lines so it is visible without tapping 'more'." },
];

const FAQ_PRIVACY: FaqItem[] = [
  { q: "Do you store the text I type?", a: "No. All conversion happens locally in your browser. The text you enter is never sent to our server, never logged and never stored. Reloading or closing the tab clears it, unless you have saved a style to your own device's favorites." },
  { q: "What is stored in localStorage?", a: "Only your favorited styles and the list of styles you recently copied, under keys prefixed with 'ff:'. This stays on your device, is not uploaded, and powers the Favorites / Recent bar. You can clear it anytime with the 'Clear local records' button." },
];

// ----- Internal-link matrix (PRD §8.3); anchors use the target keyword verbatim -----
const L = (slug: string, keyword: string): PageLink => ({ href: `/${slug}/`, keyword });

export const PAGES: PageSpec[] = [
  {
    slug: "index", path: "/", keyword: "font changer",
    title: "Font Changer — 100+ Fancy Text Styles to Copy & Paste",
    description: "Font changer for Instagram, Discord and anywhere text goes. Type once and copy 100+ fancy fonts in one click — free, no sign-up, no install.",
    h1: "Font Changer",
    breadcrumb: BC_HOME,
    schemas: ["WebApplication", "FAQPage", "HowTo", "BreadcrumbList", "WebSite", "Organization"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_HOME,
    links: [
      L("instagram-fonts", "instagram fonts"), L("fonts-for-discord", "fonts for discord"),
      L("fancy-font", "fancy font"), L("fancy-font-generator", "fancy font generator"),
      L("fonts-copy-paste", "fonts copy paste"), L("instagram-bio-fonts", "instagram bio fonts"),
      L("instagram-caption-fonts", "instagram caption fonts"),
    ],
  },
  {
    slug: "instagram-fonts", path: "/instagram-fonts/", keyword: "instagram fonts",
    title: "Instagram Fonts — Copy & Paste Bio & Caption Styles",
    description: "Which fancy fonts actually survive Instagram? Copy 100+ styles for bio, captions, stories and comments — plus which ones Instagram filters out.",
    h1: "Instagram Fonts",
    breadcrumb: [...BC_HOME, { name: "Instagram Fonts", path: "/instagram-fonts/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_IG,
    links: [
      { href: "/", keyword: "font changer" },
      L("fonts-for-discord", "fonts for discord"),
      L("fancy-font", "fancy font"), L("fonts-copy-paste", "fonts copy paste"),
      L("instagram-bio-fonts", "instagram bio fonts"), L("instagram-caption-fonts", "instagram caption fonts"),
    ],
  },
  {
    slug: "fonts-for-discord", path: "/fonts-for-discord/", keyword: "fonts for discord",
    title: "Fonts for Discord — Copy & Paste Nickname Styles",
    description: "Fancy fonts for Discord nicknames, channels and messages. Copy any style in one click — plus the length limits and mobile display issues to know first.",
    h1: "Fonts for Discord",
    breadcrumb: [...BC_HOME, { name: "Fonts for Discord", path: "/fonts-for-discord/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_DISCORD,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("fancy-font", "fancy font"), L("fonts-copy-paste", "fonts copy paste"),
    ],
  },
  {
    slug: "fancy-font", path: "/fancy-font/", keyword: "fancy font",
    title: "Fancy Font Styles — Browse Cursive, Gothic, Bubble & More",
    description: "Browse 100+ fancy font styles by type: cursive, bold, gothic, bubble, double-struck and more. See a sample of each and copy the one you like.",
    h1: "Fancy Font",
    breadcrumb: [...BC_HOME, { name: "Fancy Font", path: "/fancy-font/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_FANCY,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("fonts-for-discord", "fonts for discord"), L("fancy-font-generator", "fancy font generator"),
      L("fonts-copy-paste", "fonts copy paste"),
    ],
  },
  {
    slug: "fancy-font-generator", path: "/fancy-font-generator/", keyword: "fancy font generator",
    title: "Fancy Font Generator — Type, Pick, Copy in Seconds",
    description: "A free fancy font generator that works in your browser. Type once, preview every style live, copy with one click. No upload, no sign-up, no waiting.",
    h1: "Fancy Font Generator",
    breadcrumb: [...BC_HOME, { name: "Fancy Font Generator", path: "/fancy-font-generator/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_GEN,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("fancy-font", "fancy font"), L("fonts-copy-paste", "fonts copy paste"),
    ],
  },
  {
    slug: "fonts-copy-paste", path: "/fonts-copy-paste/", keyword: "fonts copy paste",
    title: "Fonts Copy Paste — Styles for iOS, Android & Desktop",
    description: "Copy and paste 100+ font styles anywhere. How clipboard permissions, iOS long-press, Android keyboards and per-app character limits actually behave.",
    h1: "Fonts Copy Paste",
    breadcrumb: [...BC_HOME, { name: "Fonts Copy Paste", path: "/fonts-copy-paste/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_COPY,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("fonts-for-discord", "fonts for discord"), L("fancy-font", "fancy font"),
      L("instagram-caption-fonts", "instagram caption fonts"),
    ],
  },
  {
    slug: "instagram-bio-fonts", path: "/instagram-bio-fonts/", keyword: "instagram bio fonts",
    title: "Instagram Bio Fonts — Stylish Bio Ideas Under 150 Characters",
    description: "10 ready-made Instagram bio layouts you can copy, plus the 150-character limit, line-break tricks and the styles Instagram won't filter out.",
    h1: "Instagram Bio Fonts",
    breadcrumb: [...BC_HOME, { name: "Instagram Bio Fonts", path: "/instagram-bio-fonts/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: true, enableExamples: true,
    faq: FAQ_BIO,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("instagram-caption-fonts", "instagram caption fonts"),
    ],
  },
  {
    slug: "instagram-caption-fonts", path: "/instagram-caption-fonts/", keyword: "instagram caption fonts",
    title: "Instagram Caption Fonts — Copy & Paste Styles for Captions",
    description: "Make the first three lines of your Instagram caption stand out. Copy caption-safe font styles, mix them with hashtags, and keep the text readable.",
    h1: "Instagram Caption Fonts",
    breadcrumb: [...BC_HOME, { name: "Instagram Caption Fonts", path: "/instagram-caption-fonts/" }],
    schemas: ["WebApplication", "FAQPage", "BreadcrumbList"],
    defaultStyles: DEFAULTS, enableCounter: false, enableExamples: false,
    faq: FAQ_CAPTION,
    links: [
      { href: "/", keyword: "font changer" }, L("instagram-fonts", "instagram fonts"),
      L("instagram-bio-fonts", "instagram bio fonts"),
    ],
  },
  // ---- Support pages (not in 8/8 index target; only linked from footer) ----
  {
    slug: "privacy", path: "/privacy/", keyword: "privacy policy",
    title: "Privacy Policy — FancyFont",
    description: "How FancyFont handles your data: text is converted locally and never uploaded; favorites are stored only in your browser; analytics and ads explained.",
    h1: "Privacy Policy",
    breadcrumb: [...BC_HOME, { name: "Privacy Policy", path: "/privacy/" }],
    schemas: ["BreadcrumbList"],
    defaultStyles: [], enableCounter: false, enableExamples: false,
    faq: FAQ_PRIVACY, links: [], isSupport: true,
  },
  {
    slug: "about", path: "/about/", keyword: "about",
    title: "About FancyFont",
    description: "FancyFont is a free, private browser tool that turns text into 110 copy-and-paste Unicode font styles. Learn who runs it and how to get in touch.",
    h1: "About FancyFont",
    breadcrumb: [...BC_HOME, { name: "About", path: "/about/" }],
    schemas: ["BreadcrumbList", "Organization"],
    defaultStyles: [], enableCounter: false, enableExamples: false,
    faq: [], links: [], isSupport: true,
  },
];

export const PAGE_BY_SLUG: Record<string, PageSpec> = Object.fromEntries(
  PAGES.map((p) => [p.slug, p])
);

export const TOOL_PAGES = PAGES.filter((p) => !p.isSupport);
export const LIVE_PAGES = PAGES; // all 10 are live at launch (8 keywords + privacy + about)

// 10 ready-made bio examples (≤150 code points each) for /instagram-bio-fonts/ (FR-07).
export const BIO_EXAMPLES: { id: string; text: string; note: string }[] = [
  { id: "ex1", text: "𝒮𝒶𝓇𝒶𝒽 ✦ 𝒟𝑒𝓈𝒾𝑔𝓃𝑒𝓇", note: "Single-line minimal — name + role, great default." },
  { id: "ex2", text: "Ⓜⓐⓨⓐ\n𝕃𝕠𝕟𝕕𝕠𝕟 ✦ 𝕌𝕂", note: "Two-line split — name on top, location below." },
  { id: "ex3", text: "✧ 𝕁𝕒𝕜𝕖 ✧\n𝕡𝕙𝕠𝕥𝕠𝕘𝕣𝕒𝕡𝕙𝕖𝕣", note: "Symbol frame — decorative but still readable." },
  { id: "ex4", text: "ᴇᴍɪʟʏ · ɴᴜᴛʀɪᴛɪᴏɴɪꜱᴛ\nᴀᴜꜱᴛɪɴ, ᴛx", note: "Small caps — professional and quiet." },
  { id: "ex5", text: "𝕷𝖊𝖔 ✦ 𝕮𝖔𝖉𝖊𝖗\n𝖇𝖚𝖎𝖑𝖉𝖎𝖓𝖌 𝖙𝖍𝖎𝖓𝖌𝖘 𝖔𝖓𝖑𝖎𝖓𝖊", note: "Gothic — strong personal-brand feel." },
  { id: "ex6", text: "𝐒𝐨𝐩𝐡𝐢𝐚 | 𝐌𝐚𝐤𝐞𝐮𝐩 𝐀𝐫𝐭𝐢𝐬𝐭\n𝐋𝐨𝐬 𝐀𝐧𝐠𝐞𝐥𝐞𝐬 → 𝐛𝐨𝐨𝐤 𝐛𝐞𝐥𝐨𝐰", note: "Bold with CTA — drives to the link field." },
  { id: "ex7", text: "𝓛𝓾𝓬𝓪 ☕ 𝓬𝓸𝓯𝓯𝓮𝓮 & 𝓬𝓸𝓭𝓮\n𝓜𝓲𝓵𝓪𝓷", note: "Script + emoji — warm, casual creator vibe." },
  { id: "ex8", text: "【ＮＯＡＨ】\nｍｕｓｉｃ · ｔｏｋｙｏ", note: "Fullwidth + bracket — stands out in the feed." },
  { id: "ex9", text: "ₐᵣᵢ ₊ ᵣᵤₙₙₑᵣ\nᵇᵉʳˡⁱⁿ ✦ ʰᵃˡᶠ ᵐᵃʳᵃᵗʰᵒⁿ", note: "Tiny script — playful, fits a lot in 150." },
  { id: "ex10", text: "ᴍɪᴀ • ᴛʀᴀᴠᴇʟ\n✈ 40 ᴄᴏᴜɴᴛʀɪᴇꜱ ᴀɴᴅ ᴄᴏᴜɴᴛɪɴɢ", note: "Mixed small caps + plain — clean and scannable." },
];

// Category blurb used by the 12 category cards (PRD §6.1).
export type { CategoryId };
