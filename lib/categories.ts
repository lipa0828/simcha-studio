export type Category = {
  slug: string;
  label: string;
  hebrew: string;
  blurb: string;
  children?: string[];
};

export const navCategories: Category[] = [
  {
    slug: "its-a-boy",
    label: "It's a Boy",
    hebrew: "בן זכר",
    blurb: "Shalom zachor, vach nacht, bris, and pidyon haben.",
    children: ["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"],
  },
  {
    slug: "kiddush",
    label: "It's a Girl / Kiddush",
    hebrew: "קידוש",
    blurb: "A kiddush for a new daughter.",
  },
  {
    slug: "upsherin",
    label: "Upsherin",
    hebrew: "אפשערן",
    blurb: "The third birthday, a first haircut, a kippah and tzitzis.",
  },
  {
    slug: "bar-mitzvah",
    label: "Bar Mitzvah",
    hebrew: "בר מצוה",
    blurb: "Tefillin, the aliyah, and the Shabbos seudah.",
  },
  {
    slug: "tenoyim-vort",
    label: "Tenoyim / Vort",
    hebrew: "תנאים",
    blurb: "Tenoyim, a vort, or a l'chaim.",
    children: ["tenoyim", "vort", "lchaim"],
  },
  {
    slug: "bavarfen",
    label: "Bavarfen",
    hebrew: "אויפרוף",
    blurb: "The aufruf Shabbos, when the chosson is called to the Torah.",
  },
  {
    slug: "wedding",
    label: "Wedding",
    hebrew: "חתונה",
    blurb: "A chuppah card for both families.",
  },
  {
    slug: "sheva-brachos",
    label: "Sheva Brachos",
    hebrew: "שבע ברכות",
    blurb: "A card for one of the seven nights.",
  },
];

export const leafCategories: Category[] = [
  { slug: "shalom-zachor", label: "Shalom Zachor", hebrew: "שלום זכר", blurb: "Friday night after a boy is born." },
  { slug: "vach-nacht", label: "Vach Nacht", hebrew: "וואך נאכט", blurb: "The night before the bris." },
  { slug: "bris", label: "Bris", hebrew: "ברית מילה", blurb: "Bris milah, with room for the sandak and the mohel." },
  { slug: "pidyon-haben", label: "Pidyon Haben", hebrew: "פדיון הבן", blurb: "Redeeming a firstborn son." },
  { slug: "kiddush", label: "It's a Girl / Kiddush", hebrew: "קידוש", blurb: "A kiddush for a new daughter." },
  { slug: "upsherin", label: "Upsherin", hebrew: "אפשערן", blurb: "A boy's third birthday." },
  { slug: "bar-mitzvah", label: "Bar Mitzvah", hebrew: "בר מצוה", blurb: "The bar mitzvah Shabbos." },
  { slug: "tenoyim", label: "Tenoyim", hebrew: "תנאים", blurb: "Signing tenoyim." },
  { slug: "vort", label: "Vort", hebrew: "ווארט", blurb: "The vort seudah." },
  { slug: "lchaim", label: "L'chaim", hebrew: "לחיים", blurb: "A l'chaim for a new engagement." },
  { slug: "bavarfen", label: "Bavarfen", hebrew: "אויפרוף", blurb: "Aufruf Shabbos." },
  { slug: "wedding", label: "Wedding", hebrew: "חתונה", blurb: "The chuppah and the seudah." },
  { slug: "sheva-brachos", label: "Sheva Brachos", hebrew: "שבע ברכות", blurb: "One night of sheva brachos." },
];

export const occasionCategories: Category[] = [
  { slug: "chanukah", label: "Chanukah", hebrew: "חנוכה", blurb: "A correct eight-branch chanukiah, plus the shamash." },
  { slug: "purim", label: "Purim", hebrew: "פורים", blurb: "A seudah card, hamantaschen on the table." },
  { slug: "yom-tov", label: "Yom Tov", hebrew: "יום טוב", blurb: "A card for a yom tov meal." },
];

const all = [...navCategories, ...leafCategories, ...occasionCategories];

export function getCategory(slug: string): Category | undefined {
  return all.find((category) => category.slug === slug);
}

export function categoryLabel(slug: string): string {
  return getCategory(slug)?.label || slug;
}

export const styleLabels: Record<string, string> = {
  moody: "Moody photo",
  floral: "Floral",
  formal: "Formal",
  parchment: "Parchment",
  torn: "Torn paper",
};
