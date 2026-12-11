export type FieldMeta = {
  label: string;
  hebrew: string;
  dir: "rtl" | "ltr";
  placeholder: string;
};

export const FIELDS: Record<string, FieldMeta> = {
  family: { label: "Family name", hebrew: "שם המשפחה", dir: "rtl", placeholder: "הורוביץ" },
  father: { label: "Baal simcha / father", hebrew: "בעל השמחה", dir: "rtl", placeholder: "חיים יעקב" },
  mother: { label: "Mother", hebrew: "האם", dir: "rtl", placeholder: "פייגא מלכה" },
  mechutan: { label: "Mechutan / father-in-law", hebrew: "מחותן", dir: "rtl", placeholder: "יוסף דוד" },
  mechutenes: { label: "Mechutenes", hebrew: "מחותנת", dir: "rtl", placeholder: "רחל לאה" },
  child: { label: "Child's name", hebrew: "שם הילד או הילדה", dir: "rtl", placeholder: "מנחם מענדל" },
  chosson: { label: "Chosson", hebrew: "חתן", dir: "rtl", placeholder: "יעקב יוסף" },
  kallah: { label: "Kallah", hebrew: "כלה", dir: "rtl", placeholder: "שרה מלכה" },
  sandak: { label: "Sandak", hebrew: "סנדק", dir: "rtl", placeholder: "הרב אברהם כהן" },
  mohel: { label: "Mohel", hebrew: "מוהל", dir: "rtl", placeholder: "ר׳ שמעון מילער" },
  kohen: { label: "Kohen", hebrew: "כהן", dir: "rtl", placeholder: "ר׳ חיים כהן" },
  parsha: { label: "Parsha", hebrew: "פרשה", dir: "rtl", placeholder: "מקץ" },
  hebrewDate: { label: "Date", hebrew: "תאריך", dir: "rtl", placeholder: "יום ראשון, ג׳ כסלו" },
  time: { label: "Time", hebrew: "שעה", dir: "rtl", placeholder: "חצי שעה אחר מעריב" },
  place: { label: "Hall or home", hebrew: "מקום", dir: "rtl", placeholder: "בית מדרש אהל יעקב" },
  address: { label: "Street address", hebrew: "כתובת", dir: "ltr", placeholder: "48 Humboldt Street, Brooklyn, NY" },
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
  { id: "chassidish", label: "Chassidish" },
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
