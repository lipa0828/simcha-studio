import { existsSync, mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { CATEGORY_FIELDS, INVITATION } from "../lib/invitation-copy.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const F = {
  frank: "Frank Ruhl Libre",
  suez: "Suez One",
  heebo: "Heebo",
  noto: "Noto Serif Hebrew",
  belle: "Bellefair",
  david: "David Libre",
  rashi: "Noto Rashi Hebrew",
};

const labels = {
  kicker: "Opening",
  title: "Title",
  body: "Invitation",
  detail: "Date and time",
  place: "Place and address",
  names: "Names",
  free: "Free line",
};

const titleFirstCategories = new Set(["shabbos-schedule", "chanukah"]);
const stackedOrder = ["kicker", "body", "title", "detail", "place", "names", "free"];
const classicOrder = ["kicker", "title", "body", "detail", "place", "names", "free"];

function blockOrder(category) {
  return titleFirstCategories.has(category) ? classicOrder : stackedOrder;
}

function shiftedY(look) {
  const title = look.title.y;
  const body = look.body.y;
  const gap = body - title;
  return {
    body: Math.round((title + gap * 0.42) * 10) / 10,
    title: Math.round((body + gap * 0.08) * 10) / 10,
  };
}

const wording = INVITATION;
const fields = CATEGORY_FIELDS;

function line(id, spec) {
  return {
    y: spec.y,
    size: spec.size,
    font: spec.font,
    color: spec.color,
    weight: spec.weight || 400,
    tracking: spec.tracking || "0",
    lineHeight: spec.lineHeight || 1.38,
    width: spec.width || (id === "title" ? 86 : 78),
  };
}

function pack(positions, colors, fonts, sizes, extras = {}) {
  const out = {};
  for (const id of classicOrder) {
    out[id] = line(id, {
      y: positions[id],
      size: sizes[id],
      font: fonts[id],
      color: colors[id],
      weight: extras.weight?.[id],
      tracking: extras.tracking?.[id],
      lineHeight: extras.lineHeight?.[id] || extras.lineHeightAll,
      width: extras.width?.[id],
    });
  }
  return out;
}

const lightColors = {
  kicker: "#e7d3a1",
  title: "#f7f1e4",
  body: "#f6f1e6",
  detail: "#f3ead8",
  place: "#e7d3a1",
  names: "#ffffff",
  free: "#e7d3a1",
};
const inkColors = {
  kicker: "#8a5a2a",
  title: "#2c241c",
  body: "#3a3128",
  detail: "#3a3128",
  place: "#6b4e2e",
  names: "#2c241c",
  free: "#8a5a2a",
};
const roseColors = {
  kicker: "#8d5a66",
  title: "#6e2c3a",
  body: "#3f2a33",
  detail: "#3f2a33",
  place: "#6e2c3a",
  names: "#3f2a33",
  free: "#8d5a66",
};
const navyInk = {
  kicker: "#8a6a3b",
  title: "#1d2430",
  body: "#243044",
  detail: "#243044",
  place: "#6d5a3c",
  names: "#1d2430",
  free: "#8a6a3b",
};
const parchmentInk = {
  kicker: "#7a5a32",
  title: "#3a2a1c",
  body: "#3f3226",
  detail: "#3f3226",
  place: "#6b4e2e",
  names: "#3a2a1c",
  free: "#7a5a32",
};

const fullY = { kicker: 13, title: 22, body: 37, detail: 52, place: 65, names: 78, free: 89 };
const moodyY = { kicker: 9, title: 16.5, body: 31, detail: 47, place: 60, names: 73, free: 85 };
const bannerY = { kicker: 8, title: 14.5, body: 24, detail: 34, place: 43, names: 52, free: 60 };
const daylightY = { kicker: 8, title: 15, body: 27, detail: 39, place: 49, names: 59, free: 68 };
const skyY = { kicker: 6.5, title: 12, body: 20, detail: 28, place: 35.5, names: 43, free: 50 };
const floralY = { kicker: 22, title: 30, body: 42, detail: 54, place: 64, names: 73, free: 82 };
const archY = { kicker: 30, title: 38, body: 49, detail: 59, place: 68, names: 76, free: 84 };
const tornY = { kicker: 23, title: 32, body: 45, detail: 57, place: 68, names: 79, free: 88 };

const displaySizes = { kicker: 2.35, title: 8.4, body: 3.0, detail: 2.75, place: 2.6, names: 3.05, free: 2.45 };
const compactSizes = { kicker: 2.15, title: 6.2, body: 2.5, detail: 2.35, place: 2.25, names: 2.5, free: 2.15 };
const tornSizes = { kicker: 2.2, title: 7.2, body: 2.7, detail: 2.5, place: 2.4, names: 2.75, free: 2.3 };

const moodyFonts = { kicker: F.heebo, title: F.suez, body: F.frank, detail: F.frank, place: F.heebo, names: F.frank, free: F.belle };
const inkFonts = { kicker: F.rashi, title: F.david, body: F.frank, detail: F.frank, place: F.heebo, names: F.frank, free: F.rashi };
const floralFonts = { kicker: F.rashi, title: F.belle, body: F.frank, detail: F.noto, place: F.heebo, names: F.frank, free: F.rashi };

const styles = {
  moody: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, overlay: "top-dark" }),
    look: pack(moodyY, lightColors, moodyFonts, displaySizes, { tracking: { kicker: "0.14em" }, lineHeight: { title: 1.05 } }),
  },
  banner: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, overlay: "top-soft" }),
    look: pack(bannerY, lightColors, moodyFonts, compactSizes, { tracking: { kicker: "0.14em" }, lineHeightAll: 1.28, lineHeight: { title: 1.05 } }),
  },
  daylight: {
    bucket: "floral",
    art: (src) => ({ kind: "photo", src, overlay: "cream-wash" }),
    look: pack(daylightY, inkColors, inkFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  sky: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, overlay: "sky" }),
    look: pack(skyY, lightColors, { ...moodyFonts, title: F.belle }, compactSizes, { tracking: { kicker: "0.16em" }, lineHeightAll: 1.22, lineHeight: { title: 1.05 } }),
  },
  floral: {
    bucket: "floral",
    art: (src) => ({ kind: "photo", src, overlay: "center-light" }),
    look: pack(floralY, roseColors, floralFonts, { ...compactSizes, title: 7.1, body: 2.75 }, { lineHeight: { title: 1.08 } }),
  },
  arch: {
    bucket: "floral",
    art: (src) => ({ kind: "photo", src, overlay: "none" }),
    look: pack(archY, inkColors, floralFonts, { ...compactSizes, title: 7.0 }, { lineHeight: { title: 1.08 } }),
  },
  jewel: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, overlay: "center-dark" }),
    look: pack(floralY, lightColors, moodyFonts, { ...compactSizes, title: 7.4 }, { tracking: { kicker: "0.14em" }, lineHeight: { title: 1.05 } }),
  },
  ivory: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "ivory-double", overlay: "none" }),
    look: pack(fullY, navyInk, { ...inkFonts, title: F.frank }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  parchment: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "parchment", overlay: "none" }),
    look: pack(fullY, parchmentInk, { ...inkFonts, title: F.david }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  torn: {
    bucket: "torn",
    art: () => ({ kind: "panel", preset: "torn-slate", overlay: "none" }),
    look: pack(tornY, parchmentInk, { ...inkFonts, title: F.david }, tornSizes, { lineHeight: { title: 1.08 } }),
  },
  navy: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "navy-gold", overlay: "none" }),
    look: pack(fullY, lightColors, { ...moodyFonts, title: F.suez }, displaySizes, { tracking: { kicker: "0.16em" }, lineHeight: { title: 1.05 } }),
  },
  blush: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "blush-frame", overlay: "none" }),
    look: pack(fullY, roseColors, floralFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  emerald: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "emerald-gold", overlay: "none" }),
    look: pack(fullY, lightColors, { ...moodyFonts, title: F.belle }, displaySizes, { tracking: { kicker: "0.16em" }, lineHeight: { title: 1.05 } }),
  },
  plum: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "plum-gold", overlay: "none" }),
    look: pack(fullY, lightColors, { ...moodyFonts, title: F.belle }, displaySizes, { tracking: { kicker: "0.16em" }, lineHeight: { title: 1.05 } }),
  },
  linen: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "linen", overlay: "none" }),
    look: pack(fullY, parchmentInk, inkFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  kraft: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "kraft", overlay: "none" }),
    look: pack(fullY, { ...inkColors, title: "#2a1c10", kicker: "#6b4520" }, inkFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  wash: {
    bucket: "floral",
    art: () => ({ kind: "panel", preset: "watercolor", overlay: "none" }),
    look: pack(fullY, { ...navyInk, title: "#1c3a4a", kicker: "#4d6d7c" }, floralFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  marble: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "marble", overlay: "none" }),
    look: pack(fullY, navyInk, { ...inkFonts, title: F.belle }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  foil: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "foil-navy", overlay: "none" }),
    look: pack(fullY, lightColors, { ...moodyFonts, title: F.suez }, displaySizes, { tracking: { kicker: "0.16em" }, lineHeight: { title: 1.05 } }),
  },
  deckle: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "deckle", overlay: "none" }),
    look: pack(fullY, parchmentInk, { ...inkFonts, title: F.david }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  laid: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "laid", overlay: "none" }),
    look: pack(fullY, parchmentInk, inkFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  baby: {
    bucket: "floral",
    art: () => ({ kind: "panel", preset: "soft-blue", overlay: "none" }),
    look: pack(fullY, { ...navyInk, title: "#1c3a4a", body: "#244454", kicker: "#4d6d7c", place: "#4d6d7c" }, floralFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  classic: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "classic-border", overlay: "none" }),
    look: pack(fullY, navyInk, { ...inkFonts, title: F.frank }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  minimal: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "minimal", overlay: "none" }),
    look: pack(fullY, navyInk, { ...inkFonts, title: F.heebo }, displaySizes, { tracking: { kicker: "0.18em" }, lineHeight: { title: 1.05 } }),
  },
  emboss: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "embossed", overlay: "none" }),
    look: pack(fullY, parchmentInk, { ...inkFonts, title: F.david }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  ink: {
    bucket: "formal",
    art: () => ({ kind: "panel", preset: "midnight-ink", overlay: "none" }),
    look: pack(fullY, lightColors, { ...moodyFonts, title: F.suez }, displaySizes, { tracking: { kicker: "0.16em" }, lineHeight: { title: 1.05 } }),
  },
  olive: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "olive-cloth", overlay: "none" }),
    look: pack(fullY, { ...inkColors, title: "#243024", kicker: "#5c6b4a" }, inkFonts, displaySizes, { lineHeight: { title: 1.08 } }),
  },
  tag: {
    bucket: "parchment",
    art: (src) => ({ kind: "photo", src, overlay: "none" }),
    look: pack(
      { kicker: 30, title: 38, body: 50, detail: 62, place: 72, names: 82, free: 90 },
      parchmentInk,
      { ...inkFonts, title: F.david },
      compactSizes,
      { lineHeight: { title: 1.05 }, width: { title: 70, body: 68, detail: 66, place: 66, names: 68 } },
    ),
  },
  tagLight: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, overlay: "none" }),
    look: pack(
      { kicker: 30, title: 38, body: 50, detail: 62, place: 72, names: 82, free: 90 },
      lightColors,
      { ...moodyFonts, title: F.belle },
      compactSizes,
      { lineHeight: { title: 1.05 }, width: { title: 70, body: 68 } },
    ),
  },
  picture: {
    bucket: "floral",
    art: (src) => ({ kind: "photo", src, bgImage: src, overlay: "flatlay", ink: "dark" }),
    look: pack(fullY, inkColors, inkFonts, { ...displaySizes, body: 2.45, detail: 2.3, place: 2.2, names: 2.45 }, { lineHeight: { title: 1.05, body: 1.18 }, width: { title: 62, body: 60, detail: 58, place: 58, names: 60 } }),
  },
  pictureLight: {
    bucket: "moody",
    art: (src) => ({ kind: "photo", src, bgImage: src, overlay: "flatlay", ink: "light" }),
    look: pack(fullY, lightColors, moodyFonts, { ...displaySizes, body: 2.45, detail: 2.3, place: 2.2, names: 2.45 }, { tracking: { kicker: "0.14em" }, lineHeight: { title: 1.05, body: 1.18 }, width: { title: 62, body: 60, detail: 58, place: 58, names: 60 } }),
  },
  candle: {
    bucket: "parchment",
    art: () => ({ kind: "panel", preset: "candle-glow", overlay: "none" }),
    look: pack(fullY, { ...parchmentInk, title: "#4a2c12", kicker: "#8a5a2a" }, { ...inkFonts, title: F.david }, displaySizes, { lineHeight: { title: 1.08 } }),
  },
};

const designs = [
  ["sz-midnight", "shalom-zachor", "Midnight Arbes", "moody", "/art/sz-beer.jpg", true],
  ["sz-eight-lights", "shalom-zachor", "Eight Lights", "banner", "/art/chanukah-menorah.jpg", true],
  ["sz-ivory", "shalom-zachor", "Cream Double Rule", "ivory", null, false],
  ["sz-parchment", "shalom-zachor", "Warm Parchment", "parchment", null, false],
  ["vn-oil", "vach-nacht", "Night Oil", "moody", "/art/vach-lamp.jpg", false],
  ["vn-torn", "vach-nacht", "Torn Slate", "torn", null, false],
  ["vn-parchment", "vach-nacht", "Evening Parchment", "parchment", null, false],
  ["vn-linen", "vach-nacht", "Cream Linen", "linen", null, false],
  ["vn-kraft", "vach-nacht", "Kraft Wrap", "kraft", null, false],
  ["vn-wash", "vach-nacht", "Watercolor Night", "wash", null, false],
  ["vn-marble", "vach-nacht", "Quiet Marble", "marble", null, false],
  ["vn-foil", "vach-nacht", "Gold Foil Navy", "foil", null, true],
  ["vn-deckle", "vach-nacht", "Deckled Parchment", "deckle", null, false],
  ["vn-laid", "vach-nacht", "Laid Paper", "laid", null, false],
  ["vn-baby", "vach-nacht", "Soft Blue", "baby", null, false],
  ["vn-classic", "vach-nacht", "Classic Border", "classic", null, true],
  ["vn-minimal", "vach-nacht", "Quiet Line", "minimal", null, false],
  ["vn-emboss", "vach-nacht", "Embossed Cream", "emboss", null, false],
  ["vn-ink", "vach-nacht", "Midnight Ink", "ink", null, false],
  ["vn-olive", "vach-nacht", "Olive Cloth", "olive", null, false],
  ["vn-candle", "vach-nacht", "Candle Glow", "candle", null, false],
  ["vn-flat-linen", "vach-nacht", "Linen Tag", "tag", "/art/flat-vn-linen.svg", true],
  ["vn-flat-deckle", "vach-nacht", "Deckle Sheet", "tag", "/art/flat-vn-deckle.svg", false],
  ["br-flat-seal", "bris", "Wax Seal", "tag", "/art/flat-br-seal.svg", true],
  ["br-flat-twine", "bris", "Twine Tag", "tag", "/art/flat-br-twine.svg", false],
  ["sz-flat-espresso", "shalom-zachor", "Espresso Cloth", "tagLight", "/art/flat-sz-espresso.svg", true],
  ["sz-flat-cotton", "shalom-zachor", "Cotton Linen", "tag", "/art/flat-sz-cotton.svg", false],
  ["up-flat-wheat", "upsherin", "Wheat Sprig", "tag", "/art/flat-up-wheat.svg", true],
  ["bm-flat-navy", "bar-mitzvah", "Navy Cloth", "tag", "/art/flat-bm-navy.svg", true],
  ["wd-flat-blush", "wedding", "Blush Flat Lay", "tag", "/art/flat-wd-blush.svg", true],
  ["sb-flat-glow", "sheva-brachos", "Candle Linen", "tag", "/art/flat-sb-glow.svg", false],
  ["kg-flat-girl", "kiddush", "Girl Tag", "tag", "/art/flat-kg-girl.svg", true],
  ["ss-flat-linen", "shabbos-schedule", "Shabbos Linen", "tag", "/art/flat-ss-linen.svg", true],
  ["ss-navy", "shabbos-schedule", "Shabbos Navy", "navy", null, false],
  ["br-chair", "bris", "White Cushion", "daylight", "/art/bris-chair.jpg", true],
  ["br-ivory", "bris", "Ivory Rule", "ivory", null, false],
  ["br-navy", "bris", "Navy and Gold", "navy", null, false],
  ["ph-coins", "pidyon-haben", "Five Coins", "banner", "/art/pidyon-coins.jpg", false],
  ["ph-parchment", "pidyon-haben", "Parchment Deed", "parchment", null, false],
  ["ph-ivory", "pidyon-haben", "Ivory Rule", "ivory", null, false],
  ["kg-roses", "kiddush", "Pale Roses", "daylight", "/art/kiddush-roses.jpg", true],
  ["kg-blush", "kiddush", "Blush Rule", "blush", null, false],
  ["kg-wreath", "kiddush", "Watercolor Wreath", "floral", "/art/watercolor-floral.jpg", true],
  ["up-kippah", "upsherin", "First Kippah", "daylight", "/art/upsherin-kippah.jpg", true],
  ["up-parchment", "upsherin", "Honey Parchment", "parchment", null, false],
  ["up-torn", "upsherin", "Torn Slate", "torn", null, false],
  ["bm-tefillin", "bar-mitzvah", "Tefillin and Siddur", "moody", "/art/bar-mitzvah-tefillin.jpg", true],
  ["bm-navy", "bar-mitzvah", "Navy and Gold", "navy", null, false],
  ["bm-parchment", "bar-mitzvah", "Parchment Aliyah", "parchment", null, false],
  ["tn-cups", "tenoyim", "Two Cups", "banner", "/art/tenoyim-glasses.jpg", true],
  ["tn-ivory", "tenoyim", "Ivory Contract", "ivory", null, false],
  ["tn-emerald", "tenoyim", "Emerald Gold", "emerald", null, false],
  ["vo-arch", "vort", "White Arch", "arch", "/art/vort-arch.jpg", false],
  ["vo-blush", "vort", "Blush Rule", "blush", null, false],
  ["vo-parchment", "vort", "Parchment Table", "parchment", null, false],
  ["lc-wine", "lchaim", "Wine and Cake", "moody", "/art/lchaim-wine-cake.jpg", true],
  ["lc-ivory", "lchaim", "Ivory Toast", "ivory", null, false],
  ["lc-torn", "lchaim", "Torn Slate", "torn", null, false],
  ["bv-mantle", "bavarfen", "Velvet Mantle", "moody", "/art/bavarfen-torah.jpg", true],
  ["bv-navy", "bavarfen", "Navy and Gold", "navy", null, false],
  ["bv-parchment", "bavarfen", "Shabbos Parchment", "parchment", null, false],
  ["wd-chuppah", "wedding", "Dusk Canopy", "sky", "/art/wedding-chuppah.jpg", true],
  ["wd-wreath", "wedding", "Watercolor Wreath", "floral", "/art/watercolor-floral.jpg", true],
  ["wd-ivory", "wedding", "Ivory Rule", "ivory", null, false],
  ["sb-candles", "sheva-brachos", "Friday Light", "moody", "/art/sheva-candles.jpg", true],
  ["sb-blush", "sheva-brachos", "Blush Rule", "blush", null, false],
  ["sb-navy", "sheva-brachos", "Navy and Gold", "navy", null, false],
  ["ch-menorah", "chanukah", "Nine Flames", "banner", "/art/chanukah-menorah.jpg", true],
  ["ch-navy", "chanukah", "Navy and Gold", "navy", null, false],
  ["ch-parchment", "chanukah", "Parchment Lights", "parchment", null, false],
  ["pu-sweets", "purim", "Poppy Pocket", "jewel", "/art/purim-sweets.jpg", false],
  ["pu-plum", "purim", "Plum and Gold", "plum", null, false],
  ["pu-parchment", "purim", "Parchment Seudah", "parchment", null, false],
  ["yt-ivory", "yom-tov", "Ivory Table", "ivory", null, true],
  ["yt-navy", "yom-tov", "Navy and Gold", "navy", null, false],
  ["yt-parchment", "yom-tov", "Festival Parchment", "parchment", null, false],
];

const suite = [
  ["linen", "Linen Weave"],
  ["kraft", "Kraft Hanging Tag"],
  ["deckle", "Deckle Cotton"],
  ["emboss", "Embossed Ivory"],
  ["foil", "Navy Foil"],
  ["olive", "Olive Forest"],
  ["plum", "Burgundy Foil"],
  ["wash", "Watercolor Wash"],
  ["marble", "Marble and Brass"],
  ["candle", "Wax Glow"],
];
const prefixes = {
  "shalom-zachor": "sz",
  "vach-nacht": "vn",
  bris: "br",
  "pidyon-haben": "ph",
  kiddush: "kg",
  upsherin: "up",
  "bar-mitzvah": "bm",
  tenoyim: "tn",
  vort: "vo",
  lchaim: "lc",
  bavarfen: "bv",
  wedding: "wd",
  "sheva-brachos": "sb",
  "shabbos-schedule": "ss",
};
const taken = new Set(designs.map((row) => row[0]));
for (const [category, prefix] of Object.entries(prefixes)) {
  for (const [style, name] of suite) {
    const id = `${prefix}-${style}`;
    if (taken.has(id)) continue;
    taken.add(id);
    designs.push([id, category, name, style, null, false]);
  }
}

const modernLooks = [
  ["arch", "Stone Arch", "/art/modern-arch.svg", "tag"],
  ["half", "Half Arch", "/art/modern-half.svg", "tag"],
  ["double", "Double Deckle", "/art/modern-double.svg", "tag"],
  ["layer", "Torn Layer", "/art/modern-torn.svg", "tag"],
  ["sage", "Sage Line", "/art/modern-sage.svg", "tag"],
  ["terra", "Terracotta Ribbon", "/art/modern-terra.svg", "tag"],
  ["velvet", "Midnight Velvet", "/art/modern-velvet.svg", "tagLight"],
  ["champ", "Champagne Foil", "/art/modern-foil.svg", "tagLight"],
  ["kraft", "Modern Kraft", "/art/modern-kraft.svg", "tag"],
];
const modernCategories = {
  ...prefixes,
  chanukah: "ch",
  purim: "pu",
  "yom-tov": "yt",
};
for (const [category, prefix] of Object.entries(modernCategories)) {
  for (const [key, name, src, style] of modernLooks) {
    const id = `${prefix}-mod-${key}`;
    if (taken.has(id)) continue;
    taken.add(id);
    designs.push([id, category, name, style, src, true]);
  }
}

const plainStyles = new Set(["ivory", "parchment", "linen", "laid", "classic", "minimal", "baby"]);
const PICTURES = [
  ["kraft-linen", "Kraft and Linen", "picture"],
  ["blush-peony", "Blush Peonies", "picture"],
  ["olive-seal", "Olive Wax Seal", "picture"],
  ["terra-pampas", "Terracotta Arch", "picture"],
  ["ivory-roses", "Ivory Roses", "picture"],
  ["cotton-ribbon", "Cotton Ribbon", "picture"],
  ["sage-eucalyptus", "Sage Eucalyptus", "picture"],
  ["marble-brass", "Pearl Lace", "picture"],
  ["champagne-silk", "Golden Wheat", "picture"],
  ["shabbos-silver", "Shabbos Silver", "picture"],
  ["navy-laurel", "Navy Laurel", "pictureLight"],
  ["espresso-botanical", "Espresso Botanical", "pictureLight"],
];
const ZONES = {
  "kraft-linen": { box: [0.22, 0.36, 0.78, 0.74], ink: "#3B2A1E", accent: "#6B4F36", plate: "solid" },
  "blush-peony": { box: [0.27, 0.28, 0.73, 0.76], ink: "#6B3A44", accent: "#B76E79", plate: "cream" },
  "olive-seal": { box: [0.28, 0.33, 0.76, 0.86], ink: "#3F3A24", accent: "#6B6A3A", plate: "cream" },
  "terra-pampas": { box: [0.34, 0.36, 0.66, 0.84], ink: "#5A3326", accent: "#A8563A", plate: "cream" },
  "ivory-roses": { box: [0.26, 0.31, 0.74, 0.80], ink: "#4A3B2A", accent: "#B08D57", plate: "cream" },
  "cotton-ribbon": { box: [0.28, 0.27, 0.73, 0.77], ink: "#2F3E52", accent: "#7C93AB", plate: "cream" },
  "sage-eucalyptus": { box: [0.31, 0.28, 0.69, 0.74], ink: "#2E2E2A", accent: "#7A8A72", plate: "cream" },
  "marble-brass": { box: [0.37, 0.24, 0.76, 0.78], ink: "#4A4034", accent: "#A08C6A", plate: "cream" },
  "champagne-silk": { box: [0.24, 0.24, 0.68, 0.80], ink: "#4E3A1E", accent: "#B08A4A", plate: "cream" },
  "shabbos-silver": { box: [0.27, 0.26, 0.73, 0.75], ink: "#3A3A3A", accent: "#8C8C8C", plate: "cream" },
  "navy-laurel": { box: [0.26, 0.24, 0.68, 0.78], ink: "#F4E7C4", accent: "#C9A961", plate: "dark" },
  "espresso-botanical": { box: [0.26, 0.24, 0.70, 0.78], ink: "#F6E7C8", accent: "#C9A961", plate: "dark" },
  "tefillin-ivory": { box: [0.30, 0.26, 0.73, 0.75], ink: "#3B2A1E", accent: "#B08D57", plate: "cream" },
  "tefillin-navy": { box: [0.27, 0.24, 0.735, 0.725], ink: "#F4E7C4", accent: "#C9A961", plate: "dark" },
  "bris-booties": { box: [0.29, 0.26, 0.72, 0.73], ink: "#3B2A1E", accent: "#8A6A32", plate: "cream" },
  "girl-kiddush": { box: [0.27, 0.25, 0.76, 0.75], ink: "#6B3A44", accent: "#B76E79", plate: "cream" },
  "upsherin-scissors": { box: [0.28, 0.26, 0.74, 0.76], ink: "#3B2A1E", accent: "#8A6A32", plate: "cream" },
  "tenoyim-porcelain": { box: [0.29, 0.26, 0.745, 0.755], ink: "#3B2A1E", accent: "#B08D57", plate: "cream" },
  "aufruf-pekelach": { box: [0.30, 0.26, 0.72, 0.72], ink: "#3B2A1E", accent: "#8A6A32", plate: "cream" },
  "sheva-brachos-kiddush": { box: [0.28, 0.29, 0.745, 0.75], ink: "#4A4034", accent: "#8C8C8C", plate: "cream" },
  "chanukah-menorah": { box: [0.30, 0.26, 0.74, 0.74], ink: "#3B2A1E", accent: "#B08D57", plate: "cream" },
  "chanukah-navy": { box: [0.28, 0.235, 0.75, 0.735], ink: "#F4E7C4", accent: "#C9A961", plate: "dark" },
};
const EVENTS = [
  ["bris-booties", "Baby Blue Booties", ["bris", "shalom-zachor", "vach-nacht"]],
  ["girl-kiddush", "Blush Booties & Pearls", ["kiddush"]],
  ["upsherin-scissors", "Scissors & Honey", ["upsherin"]],
  ["tenoyim-porcelain", "Porcelain & Silk", ["tenoyim", "vort"]],
  ["aufruf-pekelach", "Organza Pekelach", ["bavarfen"]],
  ["sheva-brachos-kiddush", "Silver Kiddush & Roses", ["sheva-brachos"]],
  ["chanukah-menorah", "Silver Menorah & Linen", ["chanukah"]],
  ["chanukah-navy", "Midnight Menorah", ["chanukah"]],
];
const LEADS = {
  "shalom-zachor": ["bris-booties"],
  "vach-nacht": ["bris-booties"],
  bris: ["bris-booties"],
  kiddush: ["girl-kiddush"],
  upsherin: ["upsherin-scissors"],
  tenoyim: ["tenoyim-porcelain"],
  vort: ["tenoyim-porcelain"],
  bavarfen: ["aufruf-pekelach"],
  "sheva-brachos": ["sheva-brachos-kiddush"],
  "bar-mitzvah": ["tefillin-ivory", "tefillin-navy"],
  wedding: ["ivory-roses", "marble-brass", "navy-laurel"],
  "shabbos-schedule": ["shabbos-silver"],
  chanukah: ["chanukah-menorah", "chanukah-navy"],
};
const TEFILLIN = [
  ["tefillin-ivory", "Tefillin & Linen", "picture"],
  ["tefillin-navy", "Midnight Tefillin", "picture"],
];
function placeInZone(blocks, zone, titleFirst) {
  const [x0, y0, x1, y1] = zone.box;
  const center = ((x0 + x1) / 2) * 100;
  const width = Math.max(28, (x1 - x0) * 100 - 6);
  const fracs = titleFirst
    ? { kicker: 0.07, title: 0.2, body: 0.4, detail: 0.58, place: 0.74, names: 0.88, free: 0.96 }
    : { kicker: 0.05, body: 0.2, title: 0.46, detail: 0.62, place: 0.74, names: 0.86, free: 0.96 };
  const top = y0 * 100;
  const span = (y1 - y0) * 100;
  return blocks.map((block) => {
    const frac = fracs[block.id];
    if (frac == null) return block;
    const soft = block.id === "kicker" || block.id === "place" || block.id === "free";
    return {
      ...block,
      x: Math.round(center * 10) / 10,
      y: Math.round((top + span * frac) * 10) / 10,
      width: Math.round((block.id === "title" ? width : width - 2) * 10) / 10,
      color: soft ? zone.accent : zone.ink,
      size: block.id === "title" ? (width < 36 ? 4.8 : 5.6) : block.id === "body" ? Math.min(block.size, 2.45) : block.size,
    };
  });
}
const cardDir = join(root, "public", "cards");
mkdirSync(cardDir, { recursive: true });
writeFileSync(join(root, "content", "picture-cards.json"), JSON.stringify([...PICTURES, ...TEFILLIN, ...EVENTS.map(([slug, name]) => [slug, name, "picture"])].map(([slug, name, style]) => ({ file: `/cards/${slug}.jpg`, name, style })), null, 2) + "\n");
for (const [slug, name, style] of TEFILLIN) {
  if (!existsSync(join(cardDir, `${slug}.jpg`))) continue;
  const id = `bm-pic-${slug}`;
  if (taken.has(id)) continue;
  taken.add(id);
  designs.push([id, "bar-mitzvah", name, style, `/cards/${slug}.jpg`, true]);
}
for (const [slug, name, categories] of EVENTS) {
  if (!existsSync(join(cardDir, `${slug}.jpg`))) continue;
  for (const category of categories) {
    const prefix = modernCategories[category];
    if (!prefix) continue;
    const id = `${prefix}-pic-${slug}`;
    if (taken.has(id)) continue;
    taken.add(id);
    designs.push([id, category, name, "picture", `/cards/${slug}.jpg`, true]);
  }
}
for (const [category, prefix] of Object.entries(modernCategories)) {
  for (const [slug, name, style] of PICTURES) {
    if (!existsSync(join(cardDir, `${slug}.jpg`))) continue;
    const id = `${prefix}-pic-${slug}`;
    if (taken.has(id)) continue;
    taken.add(id);
    designs.push([id, category, name, style, `/cards/${slug}.jpg`, true]);
  }
}

function shelfRank(row) {
  const [id, category, , styleKey, src] = row;
  const slug = String(id).split("-pic-")[1] || "";
  const lead = (LEADS[category] || []).indexOf(slug);
  if (lead >= 0) return -20 + lead;
  if (String(id).includes("-pic-")) return -1;
  if (String(id).includes("-mod-")) return 0;
  if (typeof src === "string" && (src.includes("/art/flat-") || src.includes("/art/modern-"))) return 1;
  if (typeof src === "string") return 2;
  if (plainStyles.has(styleKey)) return 5;
  return 3;
}
const byCategory = new Map();
for (const row of designs) {
  const list = byCategory.get(row[1]) || [];
  list.push(row);
  byCategory.set(row[1], list);
}
const ordered = [];
for (const list of byCategory.values()) {
  list.sort((a, b) => shelfRank(a) - shelfRank(b));
  ordered.push(...list);
}
designs.length = 0;
designs.push(...ordered);

const templates = designs.map(([id, category, name, styleKey, src, featured]) => {
  const style = styles[styleKey];
  const words = wording[category];
  const blocks = [];
  const moved = titleFirstCategories.has(category) ? null : shiftedY(style.look);
  for (const blockId of blockOrder(category)) {
    const spec = style.look[blockId];
    const nusach = words[blockId];
    if (!nusach) continue;
    if (![nusach.chassidish, nusach.ashkenaz, nusach.short, nusach.yi].some((value) => value && value.trim())) continue;
    blocks.push({
      id: blockId,
      label: labels[blockId],
      x: 50,
      y: moved && moved[blockId] != null ? moved[blockId] : spec.y,
      width: spec.width,
      align: "center",
      dir: "rtl",
      font: spec.font,
      size: spec.size,
      color: spec.color,
      weight: spec.weight,
      tracking: spec.tracking,
      lineHeight: spec.lineHeight,
      nusach,
    });
  }
  const slug = String(id).includes("-pic-") ? String(id).split("-pic-")[1] : "";
  const zone = ZONES[slug];
  const placed = zone ? placeInZone(blocks, zone, titleFirstCategories.has(category)) : blocks;
  const art = style.art(src);
  if (zone && art.kind === "photo") {
    const [x0, y0, x1, y1] = zone.box;
    art.zone = { x: x0 * 100, y: y0 * 100, w: (x1 - x0) * 100, h: (y1 - y0) * 100 };
    art.plate = zone.plate;
    art.ink = zone.plate === "dark" ? "light" : "dark";
  }
  return {
    id,
    category,
    name,
    style: style.bucket,
    featured,
    free: true,
    aspect: { w: 3, h: 4 },
    art,
    fields: fields[category],
    blocks: placed,
  };
});

const outDir = join(root, "content");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "templates.json"), JSON.stringify(templates, null, 2) + "\n");
console.log(`Wrote ${templates.length} templates`);
