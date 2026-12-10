const SETS = [
  ["tenoyim", "vort", "lchaim", "bavarfen", "wedding", "sheva-brachos"],
  ["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"],
];

export function matchingCategories(category: string): string[] {
  const set = SETS.find((group) => group.includes(category));
  if (!set) return [];
  return set.filter((item) => item !== category);
}

const SAMPLES: Record<string, { id: string; name: string }> = {
  "shalom-zachor": { id: "sz-ivory", name: "Shalom Zachor" },
  "vach-nacht": { id: "vn-parchment", name: "Vach Nacht" },
  bris: { id: "br-ivory", name: "Bris" },
  "pidyon-haben": { id: "ph-ivory", name: "Pidyon Haben" },
  tenoyim: { id: "tn-ivory", name: "Tenoyim" },
  vort: { id: "vo-parchment", name: "Vort" },
  lchaim: { id: "lc-ivory", name: "L'chaim" },
  bavarfen: { id: "bv-parchment", name: "Bavarfen" },
  wedding: { id: "wd-ivory", name: "Wedding" },
  "sheva-brachos": { id: "sb-navy", name: "Sheva Brachos" },
};

export function matchingCards(category: string): { id: string; name: string }[] {
  return matchingCategories(category).map((item) => SAMPLES[item]).filter(Boolean);
}
