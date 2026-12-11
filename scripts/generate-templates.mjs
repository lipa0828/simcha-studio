import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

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

const order = ["kicker", "title", "body", "detail", "place", "names", "free"];

function n(chassidish, ashkenaz, short) {
  return { chassidish, ashkenaz, short };
}
function same(text) {
  return { chassidish: text, ashkenaz: text, short: text };
}

const place = same("{place}\n{address}");
const free = same("{free1}");
const familyNames = n("משפחת {family}\n{father}\n{mother}", "משפחת {family}\n{father}\n{mother}", "משפחת {family}");
const couple = n(
  "החתן {chosson}\nהכלה {kallah}\n{father}\n{mechutan}",
  "החתן {chosson}\nהכלה {kallah}",
  "{chosson}\n{kallah}",
);

const wording = {
  "shalom-zachor": {
    kicker: n("בעזרת השם יתברך", "בשמחה גדולה", ""),
    title: same("שלום זכר"),
    body: n(
      "הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלהשתתף עמנו בשמחת\nהולדת בננו למזל טוב",
      "אנו שמחים להזמין אתכם\nלשמחת הולדת הבן",
      "לכבוד הולדת בננו",
    ),
    detail: n("בליל שבת קודש\nפרשת {parsha}\nאי״ה {time}", "שבת קודש\nפרשת {parsha}\nבשעה {time}", "פרשת {parsha}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "vach-nacht": {
    kicker: n("ליל השימורים", "ערב הברית", ""),
    title: same("וואך נאכט"),
    body: n(
      "מזמינים אנו את אוהבינו\nלהשתתף עמנו\nבוואך נאכט\nובקריאת שמע אצל התינוק",
      "נשמח לראותכם\nבוואך נאכט\nובקריאת שמע",
      "וואך נאכט\nוקריאת שמע",
    ),
    detail: n("{hebrewDate}\nבשעה {time}\nסנדק: {sandak}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  bris: {
    kicker: n("בעזרת השם יתברך", "ברוב שמחה", ""),
    title: same("ברית מילה"),
    body: n(
      "נזכה להכניס את בננו\nבבריתו של אברהם אבינו\nבשמחה וברוב עם",
      "אנו מזמינים אתכם\nלברית המילה של בננו",
      "ברית המילה של בננו",
    ),
    detail: n("{hebrewDate}\nבשעה {time}\nסנדק: {sandak}\nמוהל: {mohel}", "{hebrewDate}\nבשעה {time}\nסנדק: {sandak}", "{hebrewDate}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "pidyon-haben": {
    kicker: n("בעזרת השם יתברך", "מצוה של הבן הבכור", ""),
    title: same("פדיון הבן"),
    body: n("נזכה לפדות את בננו הבכור\nולהודות על חסדו", "אנו מזמינים אתכם\nלפדיון הבן של בננו", "פדיון הבכור"),
    detail: n("{child}\n{hebrewDate}\nבשעה {time}\nכהן: {kohen}", "{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{hebrewDate}"),
    place,
    names: familyNames,
    free,
  },
  kiddush: {
    kicker: n("קידוש", "בשמחה", ""),
    title: same("שמחת הבת"),
    body: n("הננו שמחים להזמינכם\nלקידוש לכבוד הולדת בתנו\nלמזל טוב", "אנו מזמינים אתכם לקידוש\nלכבוד הולדת בתנו", "קידוש לכבוד בתנו"),
    detail: n("שבת קודש\nפרשת {parsha}\n{time}", "פרשת {parsha}\nבשעה {time}", "פרשת {parsha}\n{time}"),
    place,
    names: n("משפחת {family}\n{father}\n{mother}\n{child}", "משפחת {family}\n{father}\n{mother}", "משפחת {family}"),
    free,
  },
  upsherin: {
    kicker: n("לרגל יום הולדת שלוש", "בלי עין הרע", ""),
    title: same("אפשערן"),
    body: n(
      "הננו מזמינים אתכם\nלשמחת האפשערן של בננו\nשיגדל לתורה ולמצוות",
      "נשמח לראותכם\nבשמחת התספורת הראשונה",
      "אפשערן לבננו",
    ),
    detail: n("{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{hebrewDate}\nבשעה {time}", "{child}\n{time}"),
    place,
    names: familyNames,
    free,
  },
  "bar-mitzvah": {
    kicker: n("בעזרת השם יתברך", "בשמחה רבה", ""),
    title: same("בר מצוה"),
    body: n(
      "הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלשמחת בר המצוה של בננו",
      "אנו שמחים להזמין אתכם\nלבר המצוה של בננו",
      "בר המצוה של בננו",
    ),
    detail: n(
      "{child}\nשבת קודש\nפרשת {parsha}\n{hebrewDate}\nהנחת תפילין {time}",
      "{child}\nפרשת {parsha}\n{hebrewDate}\nבשעה {time}",
      "{child}\nפרשת {parsha}\n{time}",
    ),
    place: n("{shul}\n{place}\n{address}", "{shul}\n{place}\n{address}", "{shul}\n{address}"),
    names: familyNames,
    free,
  },
  tenoyim: {
    kicker: n("בסימן טוב", "בשמחה", ""),
    title: same("תנאים"),
    body: n("בשורה טובה ומבורכת\nהננו מזמינים לחתימת התנאים\nולשמחת האירוסין", "אנו שמחים להזמינכם\nלחתימת התנאים", "חתימת תנאים"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  vort: {
    kicker: n("בעזרת השם יתברך", "בשמחה", ""),
    title: same("ווארט"),
    body: n("הננו מתכבדים להזמין\nאת קרובינו וידידינו\nלסעודת הווארט", "אנו מזמינים אתכם\nלסעודת הווארט", "סעודת ווארט"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  lchaim: {
    kicker: n("מזל טוב", "בשמחה", ""),
    title: same("לחיים"),
    body: n("נשמח לראותכם\nבשמחת לחיים\nלרגל אירוסי ילדינו", "הצטרפו אלינו ללחיים\nלכבוד האירוסין", "לחיים לכבוד האירוסין"),
    detail: n("{hebrewDate}\nבשעה {time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: couple,
    free,
  },
  bavarfen: {
    kicker: n("באווארפן", "שבת שלפני החתונה", ""),
    title: same("אויפרוף"),
    body: n(
      "מזמינים אנו לעליה לתורה\nשל החתן\nבשבת קודש שלפני החתונה",
      "אנו מזמינים אתכם\nלעליית החתן לתורה",
      "עליית החתן לתורה",
    ),
    detail: n("החתן {chosson}\nהכלה {kallah}\nפרשת {parsha}\n{time}", "החתן {chosson}\nפרשת {parsha}\nבשעה {time}", "{chosson}\nפרשת {parsha}"),
    place: n("{shul}\n{address}", "{shul}\n{address}", "{address}"),
    names: n("{father}\n{mechutan}\nמשפחת {family}", "משפחת {family}", "משפחת {family}"),
    free,
  },
  wedding: {
    kicker: n("בעזרת השם יתברך", "בשמחה גדולה", ""),
    title: same("חתונה"),
    body: n(
      "ההורים שמחים להזמין אתכם\nלחופת ילדיהם\nולסעודת הנישואין",
      "ההורים מזמינים אתכם\nלשמחת נישואי ילדיהם",
      "לחופה ולסעודה",
    ),
    detail: n("החתן {chosson}\nהכלה {kallah}\n{hebrewDate}\nבשעה {time}", "החתן {chosson}\nהכלה {kallah}\n{hebrewDate}\nבשעה {time}", "{chosson}\n{kallah}\n{hebrewDate}"),
    place,
    names: n("{father}\n{mother}\n{mechutan}\n{mechutenes}", "{father}\n{mother}", "משפחת {family}"),
    free,
  },
  "sheva-brachos": {
    kicker: n("מזל טוב", "בשמחה", ""),
    title: same("שבע ברכות"),
    body: n("הננו מזמינים אתכם\nלסעודת שבע ברכות\nלכבוד החתן והכלה", "הצטרפו אלינו\nלסעודת שבע ברכות", "סעודת שבע ברכות"),
    detail: n("{chosson}\n{kallah}\n{hebrewDate}\n{time}", "{chosson}\n{kallah}\n{hebrewDate}", "{chosson}\n{kallah}"),
    place,
    names: n("המארחים\nמשפחת {family}", "משפחת {family}", "משפחת {family}"),
    free,
  },
  chanukah: {
    kicker: n("שמונה ימי אורה", "חג אורים", ""),
    title: same("חנוכה"),
    body: n("נשמח להדליק נרות עמכם\nולשבת יחד\nבערב חנוכה", "הצטרפו אלינו\nלהדלקת נרות ולשמחת החג", "הדלקת נרות"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
  purim: {
    kicker: n("שמחה ומשתה", "חג פורים", ""),
    title: same("פורים"),
    body: n("בואו לשמוח עמנו\nבסעודת פורים\nובמשלוח מנות", "נשמח לארח אתכם\nבסעודת פורים", "סעודת פורים"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
  "shabbos-schedule": {
    kicker: n("שבת שלום", "לוח השבת", ""),
    title: same("לוח שבת"),
    body: n("הדלקת נרות\nמנחה\nמעריב\nשחרית\nקידוש", "הדלקת נרות\nמנחה וקבלת שבת\nשחרית", "הדלקת נרות\nשחרית"),
    detail: n("פרשת {parsha}\n{hebrewDate}\nהדלקה {time}", "פרשת {parsha}\nהדלקה {time}", "{parsha}\n{time}"),
    place: n("{shul}\n{place}\n{address}", "{shul}\n{address}", "{address}"),
    names: same("{free1}"),
    free,
  },
  "yom-tov": {
    kicker: n("מועדים לשמחה", "חג שמח", ""),
    title: same("יום טוב"),
    body: n("נשמח לארח אתכם\nבסעודת יום טוב\nבתוך המשפחה", "הצטרפו אלינו\nלסעודת החג", "סעודת יום טוב"),
    detail: n("{hebrewDate}\n{time}", "{hebrewDate}\nבשעה {time}", "{hebrewDate}"),
    place,
    names: same("משפחת {family}"),
    free,
  },
};

const fields = {
  "shalom-zachor": ["family", "father", "mother", "parsha", "time", "place", "address", "free1"],
  "vach-nacht": ["family", "father", "mother", "hebrewDate", "time", "place", "address", "sandak", "free1"],
  bris: ["family", "father", "mother", "hebrewDate", "time", "place", "address", "sandak", "mohel", "free1"],
  "pidyon-haben": ["family", "father", "mother", "child", "hebrewDate", "time", "place", "address", "kohen", "free1"],
  kiddush: ["family", "father", "mother", "child", "parsha", "time", "place", "address", "free1"],
  upsherin: ["family", "father", "mother", "child", "hebrewDate", "time", "place", "address", "free1"],
  "bar-mitzvah": ["family", "father", "mother", "child", "parsha", "hebrewDate", "time", "shul", "place", "address", "free1"],
  tenoyim: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  vort: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  lchaim: ["family", "father", "mechutan", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  bavarfen: ["family", "father", "mechutan", "chosson", "kallah", "parsha", "time", "shul", "address", "free1"],
  wedding: ["family", "father", "mother", "mechutan", "mechutenes", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  "sheva-brachos": ["family", "chosson", "kallah", "hebrewDate", "time", "place", "address", "free1"],
  chanukah: ["family", "hebrewDate", "time", "place", "address", "free1"],
  purim: ["family", "hebrewDate", "time", "place", "address", "free1"],
  "yom-tov": ["family", "hebrewDate", "time", "place", "address", "free1"],
  "shabbos-schedule": ["shul", "parsha", "hebrewDate", "time", "place", "address", "free1"],
};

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
  for (const id of order) {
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
  ["classic", "Classic Border"],
  ["laid", "Laid Cotton"],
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

const templates = designs.map(([id, category, name, styleKey, src, featured]) => {
  const style = styles[styleKey];
  const words = wording[category];
  const blocks = [];
  for (const blockId of order) {
    const spec = style.look[blockId];
    const nusach = words[blockId];
    if (!nusach) continue;
    if (![nusach.chassidish, nusach.ashkenaz, nusach.short].some((value) => value && value.trim())) continue;
    blocks.push({
      id: blockId,
      label: labels[blockId],
      x: 50,
      y: spec.y,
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
  return {
    id,
    category,
    name,
    style: style.bucket,
    featured,
    free: true,
    aspect: { w: 3, h: 4 },
    art: style.art(src),
    fields: fields[category],
    blocks,
  };
});

const outDir = join(root, "content");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "templates.json"), JSON.stringify(templates, null, 2) + "\n");
console.log(`Wrote ${templates.length} templates`);
