export type TestSample = {
  slug: string;
  label: string;
  templateId: string;
  names: string;
  parents: string;
  when: string;
  address: string;
  time: string;
  language: "hebrew" | "yiddish";
  values: Record<string, string>;
};

export const TEST_SAMPLES: TestSample[] = [
  {
    slug: "shalom-zachor",
    label: "Shalom Zachor",
    templateId: "sz-ivory",
    names: "הורוביץ",
    parents: "חיים און פייגא",
    when: "פרשת מקץ",
    address: "48 Humboldt Street, Brooklyn",
    time: "א האלבע שעה נאך מעריב",
    language: "yiddish",
    values: { family: "הורוביץ", father: "חיים", mother: "פייגא", parsha: "מקץ", time: "א האלבע שעה נאך מעריב", address: "48 Humboldt Street, Brooklyn", place: "בית מדרש אהל יעקב" },
  },
  {
    slug: "bris",
    label: "Bris",
    templateId: "br-ivory",
    names: "כהן",
    parents: "משה און רחל",
    when: "יום ראשון",
    address: "12 Lee Avenue, Brooklyn",
    time: "אחר שחרית",
    language: "hebrew",
    values: { family: "כהן", father: "משה", mother: "רחל", child: "מנחם מענדל", hebrewDate: "יום ראשון", time: "אחר שחרית", address: "12 Lee Avenue, Brooklyn" },
  },
  {
    slug: "wedding",
    label: "Wedding",
    templateId: "wd-ivory",
    names: "פרידמן",
    parents: "אהרן און לאה",
    when: "יום שלישי בערב",
    address: "620 Bedford Avenue, Brooklyn",
    time: "6:30",
    language: "hebrew",
    values: { family: "פרידמן", father: "אהרן", mother: "לאה", chosson: "יעקב יוסף", kallah: "שרה מלכה", hebrewDate: "יום שלישי בערב", time: "6:30", address: "620 Bedford Avenue, Brooklyn", place: "אולם בית ישראל" },
  },
  {
    slug: "bar-mitzvah",
    label: "Bar Mitzvah",
    templateId: "bm-navy",
    names: "גאלדשטיין",
    parents: "דוד און מרים",
    when: "פרשת ויגש",
    address: "2 Lee Avenue, Brooklyn",
    time: "חצי שעה אחר מעריב",
    language: "hebrew",
    values: { family: "גאלדשטיין", father: "דוד", mother: "מרים", child: "שמואל", parsha: "ויגש", time: "חצי שעה אחר מעריב", address: "2 Lee Avenue, Brooklyn" },
  },
];

export function testSample(slug: string): TestSample {
  return TEST_SAMPLES.find((item) => item.slug === slug) || TEST_SAMPLES[0];
}
