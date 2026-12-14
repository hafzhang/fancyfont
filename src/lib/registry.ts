import {
  FAM, ENC, SMALL_CAPS, SUPER, SUB, SUPER_CAP, FLIP_LOW, FLIP_UP,
  MIRROR_LOW, CYR, COMB,
  mapFamily, mapAlpha, applyCombining, applySpacing,
  cps, fromCps, upperAll, reverseString, mapDigits, toRomanNum, zalgo,
} from "./maps/unicode.ts";

export type CategoryId =
  | "cursive" | "bold" | "italic" | "gothic"
  | "bubble" | "square" | "double-struck" | "small-caps"
  | "script" | "upside-down" | "fullwidth" | "glitch";

export type IgCompat = "safe" | "risky" | "blocked";

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export interface FontStyle {
  id: string;
  name: string;
  category: CategoryId;
  convert: (input: string) => string;
  sample: string;
  ig: IgCompat;
  aliases: string[];
  charsNote: string;
}

export const CATEGORIES: Category[] = [
  { id: "cursive", name: "Cursive", blurb: "Handwritten script feel — the classic choice for bios." },
  { id: "bold", name: "Bold", blurb: "Heavy weight for emphasis; steady and readable in short phrases." },
  { id: "italic", name: "Italic", blurb: "Slanted serif letters that look like typeset text." },
  { id: "gothic", name: "Gothic", blurb: "Blackletter / old-english style — strong look, lower readability." },
  { id: "bubble", name: "Bubble", blurb: "Letters inside circles; playful and great for nicknames." },
  { id: "square", name: "Square", blurb: "Letters inside squares; sharp, label-like, hard to miss." },
  { id: "double-struck", name: "Double-Struck", blurb: "Outlined double-line letters; minimal and academic." },
  { id: "small-caps", name: "Small Caps", blurb: "Lowercase rendered as small capitals — quiet and professional." },
  { id: "script", name: "Super & Sub", blurb: "Tiny raised or lowered letters for exponents, footnotes and tails." },
  { id: "upside-down", name: "Upside Down", blurb: "Flipped text for jokes and attention-grabbing captions." },
  { id: "fullwidth", name: "Fullwidth", blurb: "Wide full-width characters that take more space and stand out." },
  { id: "glitch", name: "Glitch & Symbols", blurb: "Zalgo, strikethrough, symbol frames and decorative number styles." },
];

export const DEFAULT_STYLE_IDS = [
  "script", "bold-serif", "italic-serif", "fraktur", "circled",
  "double-struck", "small-caps", "superscript", "upside-down",
  "deco-sparkle", "deco-bracket", "fullwidth",
];

const SAMPLE = "Fancy";

function note(impl: string): string {
  return `Built from ${impl}. These are real Unicode characters, not images or CSS fonts, so nothing needs to be installed.`;
}

// ----- digit helpers -----
const circledDigit = (d: number) => fromCps([0x2460 + d]); // ① ② ... ⑩ (10 maps to ⑩?)
const negCircledDigit = (d: number) => (d === 0 ? "⓿" : fromCps([0x2775 + d]));
const squaredDigit = (d: number) => fromCps([0x1f100 + d]);
// Superscript digits are NOT contiguous: ¹²³ live at U+00B9–U+00B3, the rest at U+2070/U+2074–U+2079.
const SUPER_DIGITS = ["⁰", "¹", "²", "³", "⁴", "⁵", "⁶", "⁷", "⁸", "⁹"];
const superscriptDigit = (d: number) => SUPER_DIGITS[d] ?? String(d);
const subscriptDigit = (d: number) => fromCps([0x2080 + d]);
// fullwidth punctuation map for fullwidth-symbols
const FW_SYM: Record<number, string> = {
  33: "！", 34: "＂", 35: "＃", 36: "＄", 37: "％", 38: "＆", 39: "＇",
  40: "（", 41: "）", 42: "＊", 43: "＋", 44: "，", 45: "－", 46: "．", 47: "／",
  58: "：", 59: "；", 60: "＜", 61: "＝", 62: "＞", 63: "？", 64: "＠",
  91: "［", 92: "＼", 93: "］", 94: "＾", 95: "＿", 96: "｀",
  123: "｛", 124: "｜", 125: "｝", 126: "～",
};
function fullwidthSymbol(s: string): string {
  return cps(s).map((c) => FW_SYM[c] ?? fromCps([c])).join("");
}
function mapEachDigit(s: string, fn: (d: number) => string): string {
  return s.replace(/[0-9]/g, (m) => fn(parseInt(m, 10)));
}

// Shared upside-down digit + bracket lookup (keeps the two upside-down variants distinct).
const FLIP_DIG: Record<string, string> = {
  "0": "0", "1": "Ɩ", "2": "ᄅ", "3": "Ɛ", "4": "ㄣ", "5": "ϛ",
  "6": "9", "7": "ㄥ", "8": "8", "9": "6",
};
const BRACKET_SWAP: Record<string, string> = {
  "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<",
};
function flipDigits(s: string): string {
  return mapEachDigit(s, (d) => FLIP_DIG[String(d)] ?? String(d));
}

// superscript capitals: index 0..25 for A..Z, null = keep original
const CAP_SUPER: (string | null)[] = [
  "ᴬ", "ᴮ", null, "ᴰ", null, null, "ᴳ", "ᴴ", "ᴵ", "ᴶ", "ᴷ", "ᴸ", "ᴹ",
  "ᴺ", "ᴼ", "ᴾ", null, "ᴿ", null, "ᵀ", "ᵁ", "ⱽ", "ᵂ", null, null, null,
];
// Build a 26-slot a-z aligned lookup from a sparse index→glyph record; null keeps original.
function aligned26(rec: Record<number, string>): (string | null)[] {
  return Array.from({ length: 26 }, (_, i) => rec[i] ?? null);
}
const CYR_ALIGNED = aligned26(CYR);

const wrap = (s: string, b: string, a: string) => b + s + a;

export const STYLES: FontStyle[] = [
  // ---------- Cursive (10) ----------
  { id: "script", name: "Script", category: "cursive", ig: "safe", aliases: ["cursive", "handwriting"],
    convert: (s) => mapFamily(s, FAM.script), charsNote: note("mathematical script characters (U+1D49C+)") },
  { id: "script-bold", name: "Bold Script", category: "cursive", ig: "safe", aliases: ["bold cursive"],
    convert: (s) => mapFamily(s, FAM.scriptBold), charsNote: note("bold mathematical script characters (U+1D4D0+)") },
  { id: "script-underline", name: "Script Underline", category: "cursive", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.script), COMB.underline), charsNote: note("script characters plus a combining underline") },
  { id: "script-strike", name: "Script Strike", category: "cursive", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.script), COMB.strike), charsNote: note("script characters plus a combining strikethrough") },
  { id: "script-overline", name: "Script Overline", category: "cursive", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.script), COMB.overline), charsNote: note("script characters plus a combining overline") },
  { id: "script-caps", name: "Script Caps", category: "cursive", ig: "safe", aliases: [],
    convert: (s) => mapFamily(upperAll(s), FAM.script), charsNote: note("uppercase mathematical script characters") },
  { id: "script-dot", name: "Script Dotted", category: "cursive", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.script), COMB.dot), charsNote: note("script characters plus a combining dot above") },
  { id: "script-wave", name: "Wavy Script", category: "cursive", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.script), COMB.wavy), charsNote: note("script characters plus a combining wavy underline") },
  { id: "script-spaced", name: "Spaced Script", category: "cursive", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapFamily(s, FAM.script), "\u2009"), charsNote: note("script characters with thin spaces between them") },
  { id: "script-bold-underline", name: "Bold Script Underline", category: "cursive", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.scriptBold), COMB.underline), charsNote: note("bold script characters plus a combining underline") },

  // ---------- Bold (10) ----------
  { id: "bold-serif", name: "Bold", category: "bold", ig: "safe", aliases: ["bold text"],
    convert: (s) => mapFamily(s, FAM.serifBold), charsNote: note("mathematical bold serif characters (U+1D400+)") },
  { id: "bold-sans", name: "Bold Sans", category: "bold", ig: "safe", aliases: ["sans bold"],
    convert: (s) => mapFamily(s, FAM.sansBold), charsNote: note("mathematical bold sans-serif characters (U+1D5D4+)") },
  { id: "bold-sans-underline", name: "Bold Sans Underline", category: "bold", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.sansBold), COMB.underline), charsNote: note("bold sans characters plus a combining underline") },
  { id: "bold-sans-strike", name: "Bold Sans Strike", category: "bold", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.sansBold), COMB.strike), charsNote: note("bold sans characters plus a combining strikethrough") },
  { id: "bold-serif-underline", name: "Bold Serif Underline", category: "bold", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.serifBold), COMB.underline), charsNote: note("bold serif characters plus a combining underline") },
  { id: "bold-serif-strike", name: "Bold Serif Strike", category: "bold", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.serifBold), COMB.strike), charsNote: note("bold serif characters plus a combining strikethrough") },
  { id: "bold-italic-serif", name: "Bold Italic", category: "bold", ig: "safe", aliases: ["bold italic serif"],
    convert: (s) => mapFamily(s, FAM.boldItalic), charsNote: note("mathematical bold italic serif characters (U+1D468+)") },
  { id: "bold-italic-sans", name: "Bold Italic Sans", category: "bold", ig: "safe", aliases: ["bold italic sans"],
    convert: (s) => mapFamily(s, FAM.sansBoldItalic), charsNote: note("mathematical bold italic sans-serif characters (U+1D63C+)") },
  { id: "bold-spaced", name: "Spaced Bold", category: "bold", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapFamily(s, FAM.sansBold), "\u2009"), charsNote: note("bold sans characters with thin spaces between them") },
  { id: "bold-caps", name: "Bold Caps", category: "bold", ig: "safe", aliases: [],
    convert: (s) => mapFamily(upperAll(s), FAM.serifBold), charsNote: note("uppercase bold serif characters") },

  // ---------- Italic (9) ----------
  { id: "italic-serif", name: "Italic", category: "italic", ig: "safe", aliases: ["italic text"],
    convert: (s) => mapFamily(s, FAM.italic), charsNote: note("mathematical italic serif characters (U+1D434+)") },
  { id: "italic-sans", name: "Italic Sans", category: "italic", ig: "safe", aliases: ["sans italic"],
    convert: (s) => mapFamily(s, FAM.sansItalic), charsNote: note("mathematical italic sans-serif characters (U+1D608+)") },
  { id: "italic-caps", name: "Italic Caps", category: "italic", ig: "safe", aliases: [],
    convert: (s) => mapFamily(upperAll(s), FAM.italic), charsNote: note("uppercase italic serif characters") },
  { id: "italic-spaced", name: "Spaced Italic", category: "italic", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapFamily(s, FAM.italic), "\u2009"), charsNote: note("italic characters with thin spaces between them") },
  { id: "italic-underline", name: "Italic Underline", category: "italic", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.italic), COMB.underline), charsNote: note("italic characters plus a combining underline") },
  { id: "italic-strike", name: "Italic Strike", category: "italic", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.italic), COMB.strike), charsNote: note("italic characters plus a combining strikethrough") },
  { id: "italic-sans-underline", name: "Italic Sans Underline", category: "italic", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.sansItalic), COMB.underline), charsNote: note("italic sans characters plus a combining underline") },
  { id: "italic-sans-strike", name: "Italic Sans Strike", category: "italic", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.sansItalic), COMB.strike), charsNote: note("italic sans characters plus a combining strikethrough") },
  { id: "italic-script", name: "Italic Script", category: "italic", ig: "safe", aliases: [],
    convert: (s) => cps(s).map((c, i) => {
      const ch = fromCps([c]);
      return i % 2 === 0 ? mapFamily(ch, FAM.italic) : mapFamily(ch, FAM.script);
    }).join(""), charsNote: note("alternating italic and script characters") },

  // ---------- Gothic (7) ----------
  { id: "fraktur", name: "Gothic", category: "gothic", ig: "safe", aliases: ["blackletter", "old english"],
    convert: (s) => mapFamily(s, FAM.fraktur), charsNote: note("mathematical fraktur / blackletter characters (U+1D504+)") },
  { id: "fraktur-bold", name: "Bold Gothic", category: "gothic", ig: "safe", aliases: ["bold fraktur"],
    convert: (s) => mapFamily(s, FAM.frakturBold), charsNote: note("bold mathematical fraktur characters (U+1D56C+)") },
  { id: "fraktur-underline", name: "Gothic Underline", category: "gothic", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.fraktur), COMB.underline), charsNote: note("fraktur characters plus a combining underline") },
  { id: "fraktur-strike", name: "Gothic Strike", category: "gothic", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.fraktur), COMB.strike), charsNote: note("fraktur characters plus a combining strikethrough") },
  { id: "fraktur-bold-underline", name: "Bold Gothic Underline", category: "gothic", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.frakturBold), COMB.underline), charsNote: note("bold fraktur characters plus a combining underline") },
  { id: "fraktur-caps", name: "Gothic Caps", category: "gothic", ig: "safe", aliases: [],
    convert: (s) => mapFamily(upperAll(s), FAM.fraktur), charsNote: note("uppercase fraktur characters") },
  { id: "fraktur-dot", name: "Gothic Dotted", category: "gothic", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.fraktur), COMB.dot), charsNote: note("fraktur characters plus a combining dot above") },

  // ---------- Bubble (8) ----------
  { id: "circled", name: "Bubble", category: "bubble", ig: "safe", aliases: ["circled", "bubble letters"],
    convert: (s) => mapAlpha(s, ENC.circledLow, ENC.circledUp), charsNote: note("circled letters (U+24B6 / U+24D0)") },
  { id: "circled-negative", name: "Dark Bubble", category: "bubble", ig: "safe", aliases: ["dark bubble", "negative circle"],
    convert: (s) => mapAlpha(s, ENC.circledNegUp, ENC.circledNegUp), charsNote: note("negative circled letters (U+1F150+)") },
  { id: "circled-caps", name: "Caps Bubble", category: "bubble", ig: "safe", aliases: [],
    convert: (s) => mapAlpha(upperAll(s), ENC.circledUp, ENC.circledUp), charsNote: note("uppercase circled letters (U+24B6)") },
  { id: "circled-spaced", name: "Spaced Bubble", category: "bubble", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapAlpha(s, ENC.circledLow, ENC.circledUp), "\u2009"), charsNote: note("circled letters with thin spaces between them") },
  { id: "circled-digits", name: "Bubble Numbers", category: "bubble", ig: "safe", aliases: ["circled numbers"],
    convert: (s) => mapEachDigit(s, (d) => (d < 10 ? circledDigit(d) : circledDigit(9))), charsNote: note("circled digits (U+2460+)") },
  { id: "circled-neg-digits", name: "Dark Bubble Numbers", category: "bubble", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, negCircledDigit), charsNote: note("negative circled digits (U+2776+)") },
  { id: "bubble-strike", name: "Bubble Strike", category: "bubble", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, ENC.circledLow, ENC.circledUp), COMB.strike), charsNote: note("circled letters plus a combining strikethrough") },
  { id: "bubble-underline", name: "Bubble Underline", category: "bubble", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, ENC.circledLow, ENC.circledUp), COMB.underline), charsNote: note("circled letters plus a combining underline") },

  // ---------- Square (7) ----------
  { id: "squared", name: "Square", category: "square", ig: "safe", aliases: ["squared"],
    convert: (s) => mapAlpha(s, ENC.squaredUp, ENC.squaredUp), charsNote: note("squared letters (U+1F130+)") },
  { id: "squared-negative", name: "Dark Square", category: "square", ig: "safe", aliases: ["negative square"],
    convert: (s) => mapAlpha(s, ENC.squaredNegUp, ENC.squaredNegUp), charsNote: note("negative squared letters (U+1F170+)") },
  { id: "squared-digits", name: "Square Numbers", category: "square", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, (d) => (d < 10 ? squaredDigit(d) : squaredDigit(9))), charsNote: note("squared digits where available (U+1F100+), original otherwise") },
  { id: "parenthesized", name: "Parenthesized", category: "square", ig: "safe", aliases: ["bracket letters"],
    convert: (s) => mapAlpha(lowerAll(s), ENC.parenthesizedLow, ENC.parenthesizedLow), charsNote: note("parenthesized small letters (U+249C+)") },
  { id: "bracket", name: "Bracket", category: "square", ig: "safe", aliases: [],
    convert: (s) => cps(s).map((c) => fromCps([c])).join("").replace(/\S/g, (m) => `[${m}]`), charsNote: note("each character wrapped in half-width square brackets") },
  { id: "squared-strike", name: "Square Strike", category: "square", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, ENC.squaredUp, ENC.squaredUp), COMB.strike), charsNote: note("squared letters plus a combining strikethrough") },
  { id: "squared-spaced", name: "Spaced Square", category: "square", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapAlpha(s, ENC.squaredUp, ENC.squaredUp), "\u2009"), charsNote: note("squared letters with thin spaces between them") },

  // ---------- Double-Struck (6) ----------
  { id: "double-struck", name: "Double-Struck", category: "double-struck", ig: "safe", aliases: ["outline", "double struck"],
    convert: (s) => mapFamily(s, FAM.doubleStruck), charsNote: note("mathematical double-struck characters (U+1D538+)") },
  { id: "double-struck-digits", name: "Double-Struck Numbers", category: "double-struck", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, (d) => fromCps([0x1d7d8 + d])), charsNote: note("double-struck digits (U+1D7D8+)") },
  { id: "double-struck-underline", name: "Double-Struck Underline", category: "double-struck", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.doubleStruck), COMB.underline), charsNote: note("double-struck characters plus a combining underline") },
  { id: "double-struck-strike", name: "Double-Struck Strike", category: "double-struck", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapFamily(s, FAM.doubleStruck), COMB.strike), charsNote: note("double-struck characters plus a combining strikethrough") },
  { id: "double-struck-spaced", name: "Spaced Double-Struck", category: "double-struck", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapFamily(s, FAM.doubleStruck), "\u2009"), charsNote: note("double-struck characters with thin spaces between them") },
  { id: "double-struck-caps", name: "Outline Caps", category: "double-struck", ig: "safe", aliases: [],
    convert: (s) => mapFamily(upperAll(s), FAM.doubleStruck), charsNote: note("uppercase double-struck characters") },

  // ---------- Small Caps (6) ----------
  { id: "small-caps", name: "Small Caps", category: "small-caps", ig: "safe", aliases: ["small caps text"],
    convert: (s) => mapAlpha(s, SMALL_CAPS), charsNote: note("IPA and modifier small-capital letters for lowercase") },
  { id: "small-caps-serif", name: "Serif Small Caps", category: "small-caps", ig: "safe", aliases: [],
    convert: (s) => cps(s).map((c) => {
      const ch = fromCps([c]);
      if (c >= 97 && c <= 122) return mapAlpha(ch, SMALL_CAPS);
      if (c >= 65 && c <= 90) return ch;
      if (c >= 48 && c <= 57) return fromCps([0x1d7ce + (c - 48)]);
      return ch;
    }).join(""), charsNote: note("small-cap letters with bold serif digits") },
  { id: "small-caps-underline", name: "Small Caps Underline", category: "small-caps", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, SMALL_CAPS), COMB.underline), charsNote: note("small-cap letters plus a combining underline") },
  { id: "small-caps-strike", name: "Small Caps Strike", category: "small-caps", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, SMALL_CAPS), COMB.strike), charsNote: note("small-cap letters plus a combining strikethrough") },
  { id: "small-caps-spaced", name: "Spaced Small Caps", category: "small-caps", ig: "safe", aliases: [],
    convert: (s) => applySpacing(mapAlpha(s, SMALL_CAPS), " "), charsNote: note("small-cap letters with regular spaces between them") },
  { id: "small-caps-digits", name: "Small Caps Numbers", category: "small-caps", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(mapAlpha(s, SMALL_CAPS), (d) => fromCps([0x1d7d8 + d])), charsNote: note("small-cap letters paired with double-struck digits") },

  // ---------- Super & Sub (9) ----------
  { id: "superscript", name: "Superscript", category: "script", ig: "safe", aliases: ["tiny text", "sup"],
    convert: (s) => {
      const base = mapAlpha(s, SUPER, (i) => CAP_SUPER[i] ?? null);
      return mapEachDigit(base, superscriptDigit);
    }, charsNote: note("modifier superscript letters and digits (U+2070+)") },
  { id: "subscript", name: "Subscript", category: "script", ig: "safe", aliases: ["sub"],
    convert: (s) => {
      const base = mapAlpha(s, SUB);
      return mapEachDigit(base, subscriptDigit);
    }, charsNote: note("subscript letters and digits (U+2080+)") },
  { id: "superscript-digits", name: "Superscript Numbers", category: "script", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, superscriptDigit), charsNote: note("superscript digits only (U+2070+)") },
  { id: "subscript-digits", name: "Subscript Numbers", category: "script", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, subscriptDigit), charsNote: note("subscript digits only (U+2080+)") },
  { id: "superscript-caps", name: "Superscript Caps", category: "script", ig: "safe", aliases: [],
    convert: (s) => mapAlpha(upperAll(s), "", (i) => CAP_SUPER[i] ?? null), charsNote: note("uppercased text mapped to superscript capitals where available") },
  { id: "superscript-small", name: "Tiny Script", category: "script", ig: "risky", aliases: [],
    convert: (s) => cps(s).map((c, i) => {
      const ch = fromCps([c]);
      return i % 2 === 0
        ? mapAlpha(ch, SUPER, (idx) => CAP_SUPER[idx] ?? null)
        : mapAlpha(ch, SUB);
    }).join(""), charsNote: note("alternating superscript and subscript letters") },
  { id: "subscript-underline", name: "Subscript Underline", category: "script", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, SUB), COMB.underline), charsNote: note("subscript letters plus a combining underline") },
  { id: "super-sub-mix", name: "Super/Sub Mix", category: "script", ig: "risky", aliases: [],
    convert: (s) => cps(s).map((c) => {
      const ch = fromCps([c]);
      if (c >= 65 && c <= 90) return mapAlpha(ch, "", (i) => CAP_SUPER[i] ?? null);
      if (c >= 97 && c <= 122) return mapAlpha(ch, SUB);
      return ch;
    }).join(""), charsNote: note("uppercase superscript, lowercase subscript") },
  { id: "superscript-symbols", name: "Superscript Symbols", category: "script", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(mapAlpha(s, SUPER, (i) => SUPER[i] ?? null), superscriptDigit), charsNote: note("all letters turned superscript with symbols kept readable") },

  // ---------- Upside Down (8) ----------
  { id: "upside-down", name: "Upside Down", category: "upside-down", ig: "safe", aliases: ["flipped", "flip text"],
    convert: (s) => reverseString(mapAlpha(s, FLIP_LOW, (i) => FLIP_UP[i] ?? null)), charsNote: note("mapped to upside-down glyphs and reversed") },
  { id: "upside-down-caps", name: "Upside Down Caps", category: "upside-down", ig: "safe", aliases: [],
    convert: (s) => reverseString(mapAlpha(upperAll(s), "", (i) => FLIP_UP[i] ?? null)), charsNote: note("uppercase text mapped to upside-down capitals where available") },
  { id: "mirrored", name: "Mirrored", category: "upside-down", ig: "safe", aliases: ["mirror"],
    convert: (s) => reverseString(mapAlpha(s, MIRROR_LOW)), charsNote: note("mapped to mirrored glyphs where available and reversed") },
  { id: "reversed", name: "Reversed", category: "upside-down", ig: "safe", aliases: ["backwards"],
    convert: (s) => reverseString(s), charsNote: note("character order reversed, glyphs unchanged") },
  { id: "upside-down-digits", name: "Upside Down Numbers", category: "upside-down", ig: "safe", aliases: [],
    convert: (s) => reverseString(flipDigits(s)), charsNote: note("digits mapped to upside-down shapes and reversed") },
  { id: "upside-down-strike", name: "Upside Down Strike", category: "upside-down", ig: "risky", aliases: [],
    convert: (s) => applyCombining(reverseString(mapAlpha(s, FLIP_LOW, (i) => FLIP_UP[i] ?? null)), COMB.strike), charsNote: note("upside-down text plus a combining strikethrough") },
  { id: "upside-down-underline", name: "Upside Down Underline", category: "upside-down", ig: "risky", aliases: [],
    convert: (s) => applyCombining(reverseString(mapAlpha(s, FLIP_LOW, (i) => FLIP_UP[i] ?? null)), COMB.underline), charsNote: note("upside-down text plus a combining underline") },
  { id: "upside-down-brackets", name: "Upside Down Brackets", category: "upside-down", ig: "safe", aliases: [],
    convert: (s) => {
      const flipped = flipDigits(reverseString(mapAlpha(s, FLIP_LOW, (i) => FLIP_UP[i] ?? null)));
      return [...flipped].map((ch) => BRACKET_SWAP[ch] ?? ch).join("");
    }, charsNote: note("upside-down text with flipped digits and brackets mirrored to match") },

  // ---------- Fullwidth (7) ----------
  { id: "fullwidth", name: "Fullwidth", category: "fullwidth", ig: "safe", aliases: ["wide text", "full width"],
    convert: (s) => mapAlpha(s, ENC.fullwidthLow, ENC.fullwidthUp), charsNote: note("fullwidth letters (U+FF21 / U+FF41)") },
  { id: "fullwidth-digits", name: "Fullwidth Numbers", category: "fullwidth", ig: "safe", aliases: [],
    convert: (s) => mapEachDigit(s, (d) => fromCps([0xff10 + d])), charsNote: note("fullwidth digits (U+FF10+)") },
  { id: "fullwidth-strike", name: "Fullwidth Strike", category: "fullwidth", ig: "risky", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, ENC.fullwidthLow, ENC.fullwidthUp), COMB.strike), charsNote: note("fullwidth letters plus a combining strikethrough") },
  { id: "fullwidth-underline", name: "Fullwidth Underline", category: "fullwidth", ig: "safe", aliases: [],
    convert: (s) => applyCombining(mapAlpha(s, ENC.fullwidthLow, ENC.fullwidthUp), COMB.underline), charsNote: note("fullwidth letters plus a combining underline") },
  { id: "wide-spaced", name: "Wide Spaced", category: "fullwidth", ig: "safe", aliases: ["aesthetic"],
    convert: (s) => applySpacing(s, "\u3000"), charsNote: note("letters separated by fullwidth spaces (U+3000)") },
  { id: "thin-spaced", name: "Thin Spaced", category: "fullwidth", ig: "safe", aliases: [],
    convert: (s) => applySpacing(s, "\u2009"), charsNote: note("letters separated by thin spaces (U+2009)") },
  { id: "fullwidth-symbols", name: "Fullwidth Symbols", category: "fullwidth", ig: "safe", aliases: [],
    convert: (s) => fullwidthSymbol(s), charsNote: note("punctuation converted to fullwidth forms") },

  // ---------- Glitch & Symbols (23) ----------
  { id: "zalgo-light", name: "Glitch Light", category: "glitch", ig: "risky", aliases: ["zalgo", "glitch"],
    convert: (s) => zalgo(s, 1, "both"), charsNote: note("one combining mark layered on each character") },
  { id: "zalgo-medium", name: "Glitch Medium", category: "glitch", ig: "risky", aliases: [],
    convert: (s) => zalgo(s, 3, "both"), charsNote: note("two to three combining marks layered on each character") },
  { id: "zalgo-heavy", name: "Glitch Heavy", category: "glitch", ig: "blocked", aliases: [],
    convert: (s) => zalgo(s, 6, "both"), charsNote: note("five or more combining marks — not recommended for usernames") },
  { id: "zalgo-up", name: "Glitch Up", category: "glitch", ig: "risky", aliases: [],
    convert: (s) => zalgo(s, 2, "up"), charsNote: note("combining marks layered above each character") },
  { id: "zalgo-down", name: "Glitch Down", category: "glitch", ig: "risky", aliases: [],
    convert: (s) => zalgo(s, 2, "down"), charsNote: note("combining marks layered below each character") },
  { id: "strike", name: "Strikethrough", category: "glitch", ig: "risky", aliases: ["strike through"],
    convert: (s) => applyCombining(s, COMB.strike), charsNote: note("combining long stroke overlay (U+0336) on each character") },
  { id: "underline", name: "Underline", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => applyCombining(s, COMB.underline), charsNote: note("combining low line (U+0332) under each character") },
  { id: "double-underline", name: "Double Underline", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => applyCombining(s, COMB.doubleUnderline), charsNote: note("combining double low line (U+0333) under each character") },
  { id: "wavy", name: "Wavy", category: "glitch", ig: "risky", aliases: [],
    convert: (s) => applyCombining(s, COMB.wavy), charsNote: note("combining wavy underline (U+0330) under each character") },
  { id: "slash", name: "Slashed", category: "glitch", ig: "risky", aliases: [],
    convert: (s) => applyCombining(s, COMB.slash), charsNote: note("combining short solidus overlay (U+0338) on each character") },
  { id: "deco-sparkle", name: "Sparkle", category: "glitch", ig: "safe", aliases: ["sparkle"],
    convert: (s) => wrap(s, "✧ ", " ✧"), charsNote: note("text wrapped with sparkle symbols") },
  { id: "deco-star", name: "Star", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "★ ", " ★"), charsNote: note("text wrapped with star symbols") },
  { id: "deco-heart", name: "Heart", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "♥ ", " ♥"), charsNote: note("text wrapped with heart symbols") },
  { id: "deco-arrow", name: "Arrows", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "➳ ", " ➳"), charsNote: note("text wrapped with arrow symbols") },
  { id: "deco-bracket", name: "Retro Bracket", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "【", "】"), charsNote: note("text wrapped with fullwidth corner brackets") },
  { id: "deco-corner", name: "Corner Frame", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "「", "」"), charsNote: note("text wrapped with corner brackets") },
  { id: "deco-wave", name: "Wave Frame", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "〜 ", " 〜"), charsNote: note("text wrapped with wave dash symbols") },
  { id: "deco-dot", name: "Dotted", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => applySpacing(s, " · "), charsNote: note("middle dots inserted between characters") },
  { id: "deco-plus", name: "Plus Frame", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "✚ ", " ✚"), charsNote: note("text wrapped with plus symbols") },
  { id: "deco-lightning", name: "Lightning", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => wrap(s, "⚡ ", " ⚡"), charsNote: note("text wrapped with lightning symbols") },
  { id: "flag-letters", name: "Flag Letters", category: "glitch", ig: "risky", aliases: ["regional"],
    convert: (s) => mapAlpha(s, ENC.regional, ENC.regional), charsNote: note("regional indicator symbols (U+1F1E6+) — pairs may render as flags") },
  { id: "roman-numerals", name: "Roman Numerals", category: "glitch", ig: "safe", aliases: [],
    convert: (s) => mapDigits(s, (n) => toRomanNum(n)), charsNote: note("digit runs converted to Roman numerals") },
  { id: "lookalike-cyrillic", name: "Cyrillic Look", category: "glitch", ig: "safe", aliases: ["cyrillic"],
    convert: (s) => mapAlpha(s, CYR_ALIGNED, (i) => null), charsNote: note("Latin letters swapped for visually similar Cyrillic characters where available") },
];

// compute samples after definition
for (const st of STYLES) st.sample = st.convert(SAMPLE);

export const STYLES_BY_ID: Record<string, FontStyle> = Object.fromEntries(
  STYLES.map((s) => [s.id, s])
);

function lowerAll(s: string): string {
  return s.toLowerCase();
}
