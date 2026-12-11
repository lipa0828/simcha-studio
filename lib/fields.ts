export type FieldMeta = {
  label: string;
  hebrew: string;
  dir: "rtl" | "ltr";
  placeholder: string;
};

export const FIELDS: Record<string, FieldMeta> = {
  family: { label: "Family name", hebrew: "שם המשפחה", dir: "rtl", placeholder: "שטערן" },
  father: { label: "Baal simcha", hebrew: "בעל השמחה", dir: "rtl", placeholder: "חיים צבי" },
  av: { label: "His father", hebrew: "אביו", dir: "rtl", placeholder: "משה חיים" },
  mother: { label: "Mother", hebrew: "האם", dir: "rtl", placeholder: "פייגא מלכה" },
  mechutan: { label: "Mechutan / father-in-law", hebrew: "מחותן", dir: "rtl", placeholder: "יעקב יוסף" },
  mechutenes: { label: "Mechutenes", hebrew: "מחותנת", dir: "rtl", placeholder: "רחל לאה" },
  child: { label: "Child's name", hebrew: "שם הילד או הילדה", dir: "rtl", placeholder: "שלמה דוד" },
  chosson: { label: "Chosson", hebrew: "חתן", dir: "rtl", placeholder: "שלמה דוד" },
  kallah: { label: "Kallah", hebrew: "כלה", dir: "rtl", placeholder: "מרים אסתר" },
  sandak: { label: "Sandak", hebrew: "סנדק", dir: "rtl", placeholder: "הרב אברהם כהן" },
  mohel: { label: "Mohel", hebrew: "מוהל", dir: "rtl", placeholder: "ר׳ שמעון מילער" },
  kohen: { label: "Kohen", hebrew: "כהן", dir: "rtl", placeholder: "ר׳ חיים כהן" },
  parsha: { label: "Day and parsha", hebrew: "יום ופרשה", dir: "rtl", placeholder: "ביום ד׳ פרשת ויחי" },
  englishDate: { label: "English date", hebrew: "תאריך אנגלי", dir: "ltr", placeholder: "Wednesday, December 23, 2026" },
  hebrewDate: { label: "Date", hebrew: "תאריך", dir: "rtl", placeholder: "יום א׳" },
  time: { label: "Time", hebrew: "שעה", dir: "rtl", placeholder: "לאחר מעריב" },
  place: { label: "Hall or home", hebrew: "מקום", dir: "rtl", placeholder: "אולם אשת חיל" },
  address: { label: "Street address", hebrew: "כתובת", dir: "ltr", placeholder: "184 Ross Street, Brooklyn, NY" },
  shul: { label: "Shul", hebrew: "בית הכנסת", dir: "rtl", placeholder: "בית המדרש הגדול" },
  free1: { label: "Free line", hebrew: "שורה חופשית", dir: "rtl", placeholder: "שורה משלכם" },
  free2: { label: "Second free line", hebrew: "שורה נוספת", dir: "rtl", placeholder: "" },
};

export function fieldMeta(key: string): FieldMeta {
  return FIELDS[key] || { label: key, hebrew: "", dir: "rtl", placeholder: "" };
}

export const HEBREW_FONTS = [
  "Gveret Levin",
  "Bellefair",
  "Frank Ruhl Libre",
  "Noto Rashi Hebrew",
  "Noto Serif Hebrew",
  "David Libre",
  "Miriam Libre",
  "Suez One",
  "Secular One",
  "Bona Nova",
  "Cardo",
  "Lunasima",
  "Playpen Sans Hebrew",
  "Karantina",
  "Alef",
  "Solitreo",
  "Amatic SC",
  "Heebo",
] as const;

export const NUSACH_OPTIONS = [
  { id: "chassidish", label: "Loshon Kodesh" },
  { id: "yi", label: "Yiddish" },
  { id: "ashkenaz", label: "Ashkenaz" },
  { id: "short", label: "Short" },
] as const;

export const COLOR_SWATCHES = [
  "#f7f1e4",
  "#e7d3a1",
  "#ffffff",
  "#1e2430",
  "#3d2a22",
  "#6e2c3a",
  "#1f3d34",
  "#8a5a2a",
];
