import type { Locale } from "@/lib/i18n";

export type Category = {
  slug: string;
  label: string;
  labelYi: string;
  hebrew: string;
  blurb: string;
  blurbYi: string;
  children?: string[];
};

export const navCategories: Category[] = [
  {
    slug: "its-a-boy",
    label: "It's a Boy",
    labelYi: "א בחורל",
    hebrew: "בן זכר",
    blurb: "Shalom zachor, vach nacht, bris, and pidyon haben.",
    blurbYi: "שלום זכר, וואך נאכט, ברית און פדיון הבן.",
    children: ["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"],
  },
  {
    slug: "kiddush",
    label: "It's a Girl / Kiddush",
    labelYi: "א מיידל / קידוש",
    hebrew: "קידוש",
    blurb: "A kiddush for a new daughter.",
    blurbYi: "א קידוש פאר א נייע טאכטער.",
  },
  {
    slug: "upsherin",
    label: "Upsherin",
    labelYi: "אפשערן",
    hebrew: "אפשערן",
    blurb: "The third birthday, a first haircut, a kippah and tzitzis.",
    blurbYi: "דער דריטער געבורטסטאג, דער ערשטער שער, א יארמולקע און ציצית.",
  },
  {
    slug: "bar-mitzvah",
    label: "Bar Mitzvah",
    labelYi: "בר מצוה",
    hebrew: "בר מצוה",
    blurb: "Tefillin, the aliyah, and the Shabbos seudah.",
    blurbYi: "תפילין, די עליה, און די שבת סעודה.",
  },
  {
    slug: "tenoyim-vort",
    label: "Tenoyim / Vort",
    labelYi: "תנאים / ווארט",
    hebrew: "תנאים",
    blurb: "Tenoyim, a vort, or a l'chaim.",
    blurbYi: "תנאים, א ווארט, אדער א לחיים.",
    children: ["tenoyim", "vort", "lchaim"],
  },
  {
    slug: "bavarfen",
    label: "Bavarfen",
    labelYi: "אויפרוף",
    hebrew: "אויפרוף",
    blurb: "The aufruf Shabbos, when the chosson is called to the Torah.",
    blurbYi: "שבת אויפרוף, ווען מען רופט דעם חתן צו די תורה.",
  },
  {
    slug: "wedding",
    label: "Wedding",
    labelYi: "חתונה",
    hebrew: "חתונה",
    blurb: "A chuppah card for both families.",
    blurbYi: "א חתונה קארטל פאר ביידע משפחות.",
  },
  {
    slug: "sheva-brachos",
    label: "Sheva Brachos",
    labelYi: "שבע ברכות",
    hebrew: "שבע ברכות",
    blurb: "A card for one of the seven nights.",
    blurbYi: "א קארטל פאר איינע פון די זיבן נעכט.",
  },
  {
    slug: "shabbos-schedule",
    label: "Shabbos Schedule",
    labelYi: "שבת צייטן",
    hebrew: "לוח שבת",
    blurb: "Candle lighting and the tefillos, on one card.",
    blurbYi: "ליכט צינדן און די תפילות, אויף איין קארטל.",
  },
];

export const leafCategories: Category[] = [
  { slug: "shalom-zachor", label: "Shalom Zachor", labelYi: "שלום זכר", hebrew: "שלום זכר", blurb: "Friday night after a boy is born.", blurbYi: "פרייטאג צו נאכטס, נאך א בחורל." },
  { slug: "vach-nacht", label: "Vach Nacht", labelYi: "וואך נאכט", hebrew: "וואך נאכט", blurb: "The night before the bris.", blurbYi: "די נאכט פאר דער ברית." },
  { slug: "bris", label: "Bris", labelYi: "ברית", hebrew: "ברית מילה", blurb: "Bris milah, with room for the sandak and the mohel.", blurbYi: "ברית מילה, מיט א פלאץ פארן סנדק און דעם מוהל." },
  { slug: "pidyon-haben", label: "Pidyon Haben", labelYi: "פדיון הבן", hebrew: "פדיון הבן", blurb: "Redeeming a firstborn son.", blurbYi: "פדיון פאר א בכור." },
  { slug: "kiddush", label: "It's a Girl / Kiddush", labelYi: "א מיידל / קידוש", hebrew: "קידוש", blurb: "A kiddush for a new daughter.", blurbYi: "א קידוש פאר א נייע טאכטער." },
  { slug: "upsherin", label: "Upsherin", labelYi: "אפשערן", hebrew: "אפשערן", blurb: "A boy's third birthday.", blurbYi: "א בחורלס דריטער געבורטסטאג." },
  { slug: "bar-mitzvah", label: "Bar Mitzvah", labelYi: "בר מצוה", hebrew: "בר מצוה", blurb: "The bar mitzvah Shabbos.", blurbYi: "שבת בר מצוה." },
  { slug: "tenoyim", label: "Tenoyim", labelYi: "תנאים", hebrew: "תנאים", blurb: "Signing tenoyim.", blurbYi: "שרייבן תנאים." },
  { slug: "vort", label: "Vort", labelYi: "ווארט", hebrew: "ווארט", blurb: "The vort seudah.", blurbYi: "די ווארט סעודה." },
  { slug: "lchaim", label: "L'chaim", labelYi: "לחיים", hebrew: "לחיים", blurb: "A l'chaim for a new engagement.", blurbYi: "א לחיים אויף א נייע שידוך." },
  { slug: "bavarfen", label: "Bavarfen", labelYi: "אויפרוף", hebrew: "אויפרוף", blurb: "Aufruf Shabbos.", blurbYi: "שבת אויפרוף." },
  { slug: "wedding", label: "Wedding", labelYi: "חתונה", hebrew: "חתונה", blurb: "The chuppah and the seudah.", blurbYi: "די חופה און די סעודה." },
  { slug: "sheva-brachos", label: "Sheva Brachos", labelYi: "שבע ברכות", hebrew: "שבע ברכות", blurb: "One night of sheva brachos.", blurbYi: "איין נאכט שבע ברכות." },
  { slug: "shabbos-schedule", label: "Shabbos Schedule", labelYi: "שבת צייטן", hebrew: "לוח שבת", blurb: "Candle lighting and the tefillos.", blurbYi: "ליכט צינדן און די תפילות." },
];

export const occasionCategories: Category[] = [
  { slug: "chanukah", label: "Chanukah", labelYi: "חנוכה", hebrew: "חנוכה", blurb: "A correct eight-branch chanukiah, plus the shamash.", blurbYi: "א ריכטיגער חנוכיה, אכט לעכט מיטן שמש." },
  { slug: "purim", label: "Purim", labelYi: "פורים", hebrew: "פורים", blurb: "A seudah card, hamantaschen on the table.", blurbYi: "א סעודה קארטל, המן טאשן אויפן טיש." },
  { slug: "yom-tov", label: "Yom Tov", labelYi: "יום טוב", hebrew: "יום טוב", blurb: "A card for a yom tov meal.", blurbYi: "א קארטל פאר א יום טוב סעודה." },
];

const all = [...navCategories, ...leafCategories, ...occasionCategories];

export function getCategory(slug: string): Category | undefined {
  return all.find((category) => category.slug === slug);
}

export function categoryLabel(slug: string, locale: Locale = "en"): string {
  const category = getCategory(slug);
  if (!category) return slug;
  return locale === "yi" ? category.labelYi : category.label;
}

export function categoryBlurb(slug: string, locale: Locale = "en"): string {
  const category = getCategory(slug);
  if (!category) return "";
  return locale === "yi" ? category.blurbYi : category.blurb;
}

export const styleLabels: Record<string, string> = {
  moody: "Moody photo",
  floral: "Floral",
  formal: "Formal",
  parchment: "Parchment",
  torn: "Torn paper",
};

const styleLabelsYi: Record<string, string> = {
  moody: "א טונקעל בילד",
  floral: "בלומען",
  formal: "פארמעל",
  parchment: "קלף",
  torn: "געריסן פאפיר",
};

export function styleLabel(style: string, locale: Locale = "en"): string {
  if (locale === "yi") return styleLabelsYi[style] || styleLabels[style] || style;
  return styleLabels[style] || style;
}

const designNamesYi: Record<string, string> = {
  "Midnight Arbes": "האלבע נאכט ארבעס",
  "Eight Lights": "אכט ליכט",
  "Cream Double Rule": "קרעם, צוויי ליניעס",
  "Warm Parchment": "ווארעמער קלף",
  "Night Oil": "נאכט אויל",
  "Torn Slate": "געריסענע טאוול",
  "Evening Parchment": "אוונט קלף",
  "Cream Linen": "קרעם לינע",
  "Kraft Wrap": "קראפט פאפיר",
  "Watercolor Night": "וואסערפארב נאכט",
  "Quiet Marble": "שטילער מארמער",
  "Gold Foil Navy": "גאלד אויף נאווי",
  "Deckled Parchment": "געריסענער קלף",
  "Laid Paper": "געלייגט פאפיר",
  "Soft Blue": "ווייכער בלוי",
  "Classic Border": "קלאסישער ראם",
  "Quiet Line": "א שטילע ליניע",
  "Embossed Cream": "געדריקטער קרעם",
  "Midnight Ink": "האלבע נאכט טינט",
  "Olive Cloth": "אליוו טוך",
  "Candle Glow": "ליכט שיין",
  "White Cushion": "ווייסע קישן",
  "Ivory Rule": "העלפאנדביין ליניע",
  "Navy and Gold": "נאווי און גאלד",
  "Five Coins": "פינף מטבעות",
  "Parchment Deed": "קלף שטר",
  "Pale Roses": "בלאסע רויזן",
  "Blush Rule": "בלאז ליניע",
  "Watercolor Wreath": "וואסערפארב קראנץ",
  "First Kippah": "די ערשטע יארמולקע",
  "Honey Parchment": "האניק קלף",
  "Tefillin and Siddur": "תפילין און סידור",
  "Parchment Aliyah": "קלף עליה",
  "Two Cups": "צוויי בעכער",
  "Ivory Contract": "העלפאנדביין שטר",
  "Emerald Gold": "שמראגד און גאלד",
  "White Arch": "ווייסער בויגן",
  "Parchment Table": "קלף טיש",
  "Wine and Cake": "וויין און קוכן",
  "Ivory Toast": "העלפאנדביין לחיים",
  "Velvet Mantle": "סאמעט מענטל",
  "Shabbos Parchment": "שבת קלף",
  "Dusk Canopy": "פארנאכט חופה",
  "Friday Light": "פרייטאג ליכט",
  "Nine Flames": "ניין פלאמען",
  "Parchment Lights": "קלף ליכט",
  "Poppy Pocket": "מאן טעשל",
  "Plum and Gold": "פלוים און גאלד",
  "Parchment Seudah": "קלף סעודה",
  "Ivory Table": "העלפאנדביין טיש",
  "Festival Parchment": "יום טוב קלף",
};

export function designName(name: string, locale: Locale = "en"): string {
  if (locale !== "yi") return name;
  return designNamesYi[name] || name;
}
