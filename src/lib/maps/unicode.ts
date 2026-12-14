// Unicode mapping primitives. All style converters are pure functions over code points.
// The mathematical alphanumeric block has a few "holes" where the glyph already existed
// in Letterlike Symbols; those are filled via explicit exception maps below.

export type Cp = number;

export function cps(s: string): Cp[] {
  return Array.from(s, (c) => c.codePointAt(0)!);
}

export function fromCps(arr: Cp[]): string {
  return String.fromCodePoint(...arr);
}

const isCombining = (cp: Cp) => cp >= 0x0300 && cp <= 0x036f;
const isHighSurrogate = (cp: Cp) => cp >= 0xd800 && cp <= 0xdbff;

/** Build a 26-char alphabet string starting at `base`, with index→codepoint exceptions. */
export function alpha(base: Cp, exceptions: Record<number, Cp> = {}): string {
  const out: Cp[] = [];
  for (let i = 0; i < 26; i++) out.push(exceptions[i] ?? base + i);
  return fromCps(out);
}

/** Build a 10-char digit string starting at `base`. */
export function digits(base: Cp): string {
  return fromCps(Array.from({ length: 10 }, (_, i) => base + i));
}

interface Family {
  up: string; // A-Z
  low: string; // a-z
  dig?: string; // 0-9
}

const E = {
  italic: { 7: 0x210b, 8: 0x2110, 17: 0x211b }, // H I R
  italicLow: { 7: 0x210e }, // h
  script: {
    1: 0x212c, 4: 0x2130, 5: 0x2131, 7: 0x210b, 8: 0x2110,
    11: 0x2112, 12: 0x2133, 17: 0x211b,
  }, // B E F H I L M R
  scriptLow: { 4: 0x212f, 6: 0x210a, 14: 0x2134 }, // e g o
  fraktur: { 2: 0x212d, 7: 0x210c, 8: 0x2111, 17: 0x211c, 25: 0x2128 }, // C H I R Z
  doubleStruck: {
    2: 0x2102, 7: 0x210d, 13: 0x2115, 15: 0x2119,
    16: 0x211a, 17: 0x211d, 25: 0x2124,
  }, // C H N P Q R Z
};

export const FAM: Record<string, Family> = {
  serifBold: { up: alpha(0x1d400), low: alpha(0x1d41a), dig: digits(0x1d7ce) },
  italic: { up: alpha(0x1d434, E.italic), low: alpha(0x1d44e, E.italicLow) },
  boldItalic: { up: alpha(0x1d468), low: alpha(0x1d482) },
  script: { up: alpha(0x1d49c, E.script), low: alpha(0x1d4b6, E.scriptLow) },
  scriptBold: { up: alpha(0x1d4d0), low: alpha(0x1d4ea) },
  fraktur: { up: alpha(0x1d504, E.fraktur), low: alpha(0x1d51e) },
  frakturBold: { up: alpha(0x1d56c), low: alpha(0x1d586) },
  doubleStruck: { up: alpha(0x1d538, E.doubleStruck), low: alpha(0x1d552), dig: digits(0x1d7d8) },
  sans: { up: alpha(0x1d5a0), low: alpha(0x1d5ba), dig: digits(0x1d7e2) },
  sansBold: { up: alpha(0x1d5d4), low: alpha(0x1d5ee), dig: digits(0x1d7ec) },
  sansItalic: { up: alpha(0x1d608), low: alpha(0x1d622) },
  sansBoldItalic: { up: alpha(0x1d63c), low: alpha(0x1d656) },
  mono: { up: alpha(0x1d670), low: alpha(0x1d68a), dig: digits(0x1d7f6) },
};

/** Enclosed alphabets only cover some cases; missing letters fall back to the original. */
export const ENC: Record<string, string> = {
  circledUp: alpha(0x24b6), // Ⓐ..Ⓩ
  circledLow: alpha(0x24d0), // ⓐ..ⓩ
  circledNegUp: alpha(0x1f150), // 🅰..🅉 (uppercase only)
  squaredUp: alpha(0x1f130), // 🄰..🅉
  squaredNegUp: alpha(0x1f170), // 🅰..🆉
  parenthesizedLow: alpha(0x249c), // ⒜..⒵
  fullwidthUp: alpha(0xff21), // Ａ..Ｚ
  fullwidthLow: alpha(0xff41), // ａ..ｚ
  regional: alpha(0x1f1e6), // 🇦..🇿
};

// Small caps: lowercase only. Missing q/s/x/z keep regular capital form is wrong for
// lowercase; use the closest available small-cap glyph and fall back to original if absent.
export const SMALL_CAPS =
  "ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ";

// Superscript / subscript letters, aligned index 0..25 = a..z. Sparse arrays:
// "" / null means "keep the original character". Kept as arrays (not joined) so
// empty slots stay aligned — joining would collapse them and misplace later glyphs.
// q has no true superscript form, so it falls back to the original.
export const SUPER: (string | null)[] = [
  "ᵃ","ᵇ","ᶜ","ᵈ","ᵉ","ᶠ","ᵍ","ʰ","ⁱ","ʲ","ᵏ","ˡ","ᵐ","ⁿ","ᵒ","ᵖ",null,"ʳ","ˢ","ᵗ","ᵘ","ᵛ","ʷ","ˣ","ʸ","ᶻ",
];
export const SUB: (string | null)[] = [
  "ₐ",null,null,null,"ₑ",null,null,"ₕ","ᵢ","ⱼ","ₖ","ₗ","ₘ","ₙ","ₒ","ₚ",null,"ᵣ","ₛ","ₜ","ᵤ","ᵥ",null,"ₓ",null,null,
];
// Superscript capitals (partial). A B D E G H I J K L M N O P R T U V W
export const SUPER_CAP = "ᴬᴮᴰᴱᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᴿᵀᵁⱽᵂ";

// Upside-down lowercase map (a-z). '' = no glyph, keep original.
export const FLIP_LOW = "ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz";
// Upside-down capitals that have reasonable glyphs; others fall back.
export const FLIP_UP: Record<number, string> = {
  0: "∀", 2: "Ɔ", 4: "Ǝ", 5: "Ⅎ", 7: "H", 8: "I", 9: "ſ",
  10: "ʞ", 12: "W", 13: "N", 14: "O", 15: "Ԁ", 16: "Q", 17: "ᴚ",
  18: "S", 19: "⊥", 20: "∩", 21: "Λ", 22: "M", 23: "X", 24: "⅄", 25: "Z",
};
// Horizontal mirror (a-z).
export const MIRROR_LOW = "ɒdɔbɘʇϱнιʝκ|ɯυoqpɿƨƚuvwxγƹ";
// Cyrillic lookalikes for a subset of Latin letters.
export const CYR: Record<number, string> = {
  0: "а", 1: "б", 4: "е", 5: "ғ", 7: "н", 8: "і", 10: "к", 12: "м", 13: "н",
  14: "о", 15: "р", 17: "г", 18: "ѕ", 19: "т", 20: "и", 21: "ѵ", 23: "х", 24: "у",
};

export const COMB = {
  strike: 0x0336,
  underline: 0x0332,
  doubleUnderline: 0x0333,
  wavy: 0x0330,
  slash: 0x0338,
  overline: 0x0305,
  dot: 0x0307,
};

/** Map a string using a family: A-Z→up, a-z→low, 0-9→dig, everything else untouched. */
export function mapFamily(s: string, f: Family): string {
  // Split each alphabet into code-point strings up front: indexing an astral string
  // like "𝐚𝐛" with [i] returns a lone surrogate, not a glyph.
  const up = Array.from(f.up);
  const low = Array.from(f.low);
  const dig = f.dig ? Array.from(f.dig) : [];
  const out: string[] = [];
  for (const c of cps(s)) {
    if (c >= 65 && c <= 90) out.push(up[c - 65] ?? fromCps([c]));
    else if (c >= 97 && c <= 122) out.push(low[c - 97] ?? fromCps([c]));
    else if (dig.length && c >= 48 && c <= 57) out.push(dig[c - 48] ?? fromCps([c]));
    else out.push(fromCps([c]));
  }
  return out.join("");
}

type AlphaMap = string | readonly (string | null | undefined)[];

/** Map A-Z/a-z through a 26-slot map (dense string or sparse array); digits untouched. */
export function mapAlpha(
  s: string,
  lowMap: AlphaMap,
  upMap?: string | ((idx: number) => string | null)
): string {
  const low: readonly (string | null | undefined)[] =
    typeof lowMap === "string" ? Array.from(lowMap) : lowMap;
  const upArr: readonly string[] | null =
    typeof upMap === "string" ? Array.from(upMap) : null;
  const out: string[] = [];
  for (const c of cps(s)) {
    if (c >= 97 && c <= 122) {
      const v = low[c - 97];
      out.push(v ? v : fromCps([c]));
    } else if (c >= 65 && c <= 90) {
      let ch: string | null = null;
      if (upArr) ch = upArr[c - 65] ?? null;
      else if (upMap) ch = upMap(c - 65);
      out.push(ch ?? fromCps([c]));
    } else {
      out.push(fromCps([c]));
    }
  }
  return out.join("");
}

/** Insert a combining mark after every non-combining, non-surrogate base character. */
export function applyCombining(s: string, mark: Cp): string {
  const out: Cp[] = [];
  for (const c of cps(s)) {
    out.push(c);
    if (!isCombining(c) && !isHighSurrogate(c)) out.push(mark);
  }
  return fromCps(out);
}

/** Insert a spacer between every character (after non-combining bases). */
export function applySpacing(s: string, spacer: string): string {
  const parts: string[] = [];
  for (const c of cps(s)) parts.push(fromCps([c]));
  return parts.join(spacer);
}

export function upperAll(s: string): string {
  return s.toUpperCase();
}

export function reverseString(s: string): string {
  return cps(s).reverse().map((c) => fromCps([c])).join("");
}

export function mapDigits(s: string, fn: (n: number) => string): string {
  return s.replace(/\d+/g, (m) => fn(parseInt(m, 10)));
}

const ROMAN = [
  "", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX",
  "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX",
  "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC", "C", "D", "M",
];
function toRoman(n: number): string {
  if (n <= 0) return String(n);
  if (n < ROMAN.length) return ROMAN[n];
  let r = "";
  const pairs: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  for (const [v, sym] of pairs) {
    while (n >= v) { r += sym; n -= v; }
  }
  return r;
}
export const toRomanNum = toRoman;

// Deterministic combining-mark pools for zalgo.
export const ZALGO_DOWN = [0x0316, 0x0317, 0x0318, 0x0319, 0x031c, 0x031d, 0x031e, 0x031f, 0x0320, 0x0324, 0x0325, 0x0326, 0x0329, 0x032a, 0x032b, 0x032c, 0x032d, 0x032e, 0x032f, 0x0330];
export const ZALGO_UP = [0x0300, 0x0301, 0x0302, 0x0303, 0x0304, 0x0305, 0x0306, 0x0307, 0x0308, 0x0309, 0x030a, 0x030b, 0x030c, 0x030d, 0x030e, 0x030f, 0x0310, 0x0311, 0x0312, 0x0313, 0x0314, 0x0315, 0x031a, 0x031b, 0x033a, 0x033b, 0x033c, 0x033d, 0x033e, 0x033f, 0x0340, 0x0341, 0x0342, 0x0343, 0x0344, 0x0346, 0x034a, 0x034b, 0x034c, 0x034d, 0x034e, 0x034f, 0x0350, 0x0351, 0x0352, 0x0353, 0x0354, 0x0355, 0x0356, 0x0357, 0x0358, 0x0359, 0x035a, 0x035b, 0x035c, 0x035d, 0x035e, 0x035f, 0x0360, 0x0361, 0x0362, 0x0363, 0x0364, 0x0365, 0x0366, 0x0367, 0x0368, 0x0369, 0x036a, 0x036b, 0x036c, 0x036d, 0x036e, 0x036f];

export function zalgo(s: string, count: number, dir: "up" | "down" | "both"): string {
  const pool =
    dir === "up" ? ZALGO_UP : dir === "down" ? ZALGO_DOWN : [...ZALGO_UP, ...ZALGO_DOWN];
  let seed = 7;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const out: Cp[] = [];
  for (const c of cps(s)) {
    out.push(c);
    if (!isCombining(c) && !isHighSurrogate(c)) {
      for (let i = 0; i < count; i++) {
        out.push(pool[Math.floor(rand() * pool.length)]);
      }
    }
  }
  return fromCps(out);
}
