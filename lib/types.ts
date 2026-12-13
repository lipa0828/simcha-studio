export type Nusach = "chassidish" | "ashkenaz" | "short" | "yi";

export type PhotoTint = { color: string; strength?: number };

export type Art =
  | { kind: "photo"; src: string; overlay: string; bgImage?: string; ink?: "dark" | "light"; plate?: "cream" | "solid" | "dark"; zone?: { x: number; y: number; w: number; h: number } }
  | { kind: "panel"; preset: string; overlay: "none" };

export type TemplateBlock = {
  id: string;
  label: string;
  x: number;
  y: number;
  width: number;
  align: "center";
  dir: "rtl" | "ltr";
  font: string;
  size: number;
  color: string;
  weight: number;
  tracking: string;
  lineHeight: number;
  nusach: Record<Nusach, string>;
};

export type Template = {
  id: string;
  category: string;
  name: string;
  style: string;
  featured?: boolean;
  free?: boolean;
  aspect: { w: number; h: number };
  art: Art;
  fields: string[];
  blocks: TemplateBlock[];
};

export type BlockOverride = {
  text?: string;
  font?: string;
  size?: number;
  color?: string;
  dy?: number;
  dx?: number;
  rotate?: number;
  foil?: boolean;
  hidden?: boolean;
  skip?: number[];
};

export type CardExtra = {
  id: string;
  text: string;
  y: number;
  size: number;
  color: string;
  font?: string;
  rotate?: number;
};

export type CardImage = {
  id: string;
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
};

export type Overrides = Record<string, BlockOverride>;

export type CardState = {
  values: Record<string, string>;
  nusach: Nusach;
  scale: number;
  globalColor: string | null;
  overrides: Overrides;
  extras?: CardExtra[];
  images?: CardImage[];
  frame?: "none" | "gold" | "double";
  background?: string | null;
  preset?: string | null;
  accent?: string | null;
  tint?: string | null;
  photoTint?: PhotoTint | null;
  font?: string | null;
  fontWeight?: number | null;
  align?: "center" | "start" | "end";
  ornament?: "none" | "rule" | "dots" | "leaves";
};

export type ResolvedBlock = {
  id: string;
  label: string;
  text: string;
  x: number;
  y: number;
  width: number;
  font: string;
  size: number;
  color: string;
  weight: number;
  tracking: string;
  lineHeight: number;
  dir: "rtl" | "ltr";
  rotate?: number;
  foil?: boolean;
};
