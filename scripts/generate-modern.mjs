import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../public/art");
mkdirSync(out, { recursive: true });

function svg(body) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">${body}</svg>\n`;
}

const files = {
  "modern-arch.svg": svg(`
    <defs>
      <pattern id="stone" width="28" height="22" patternUnits="userSpaceOnUse">
        <rect width="28" height="22" fill="#e6dccb"/>
        <path d="M0 11h28M14 0v22" stroke="rgba(120,100,70,0.16)" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="900" height="1200" fill="url(#stone)"/>
    <path d="M120 1080 V430 A330 330 0 0 1 780 430 V1080 Z" fill="#f7f1e6"/>
    <path d="M150 1080 V450 A300 300 0 0 1 750 450 V1080" fill="none" stroke="#c6a15b" stroke-width="3"/>
    <path d="M168 1080 V468 A282 282 0 0 1 732 468 V1080" fill="none" stroke="rgba(42,33,24,0.18)" stroke-width="1"/>
  `),
  "modern-half.svg": svg(`
    <rect width="900" height="1200" fill="#2a2118"/>
    <rect x="70" y="70" width="760" height="1060" fill="#f4efe6"/>
    <path d="M70 70 H430 A360 360 0 0 1 70 790 Z" fill="#2a2118"/>
    <path d="M70 70 H430 A360 360 0 0 1 70 790" fill="none" stroke="#c6a15b" stroke-width="3"/>
    <path d="M250 280 h480 M250 320 h320" stroke="rgba(42,33,24,0.2)" stroke-width="2"/>
  `),
  "modern-double.svg": svg(`
    <rect width="900" height="1200" fill="#efe4d4"/>
    <path d="M210 150 h470 l40 40 v760 l-40 40 H210 l-40 -40 V190 Z" fill="#e7b89a"/>
    <path d="M150 230 h500 c30 8 40 20 48 48 v700 c-10 36 -24 48 -52 54 H170 c-28 -6 -40 -20 -48 -52 V280 c8 -30 18 -42 48 -50 Z" fill="#f7f1e6" stroke="#cbb89a"/>
    <path d="M186 300 h430 M186 340 h300" stroke="rgba(90,70,40,0.18)" stroke-width="2"/>
  `),
  "modern-torn.svg": svg(`
    <defs>
      <pattern id="grain" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="#d9cbb8"/>
        <circle cx="4" cy="6" r="1" fill="rgba(90,70,40,0.18)"/>
        <circle cx="12" cy="14" r="1" fill="rgba(255,255,255,0.35)"/>
      </pattern>
    </defs>
    <rect width="900" height="1200" fill="url(#grain)"/>
    <path d="M140 160 h560 l30 24 -18 36 28 20 -10 40 22 18 v640 l-26 30 16 28 -34 22 H180 l-24 -30 18 -26 -22 -18 V240 l20 -28 -16 -24 Z" fill="#fbf7f0"/>
    <path d="M190 240 h470" stroke="#c6a15b" stroke-width="2"/>
  `),
  "modern-sage.svg": svg(`
    <rect width="900" height="1200" fill="#e4efe4"/>
    <rect x="130" y="150" width="640" height="900" rx="6" fill="#f7f6f1"/>
    <g fill="none" stroke="#6d7a62" stroke-width="2">
      <path d="M90 980 c40 -20 50 -70 20 -110 c30 10 70 0 90 -30"/>
      <path d="M800 180 c-30 20 -40 60 -10 90 c-24 -6 -50 8 -70 28"/>
      <path d="M170 220 q40 10 20 40 M730 980 q-30 16 -10 36"/>
    </g>
    <rect x="190" y="250" width="520" height="700" fill="none" stroke="rgba(80,100,74,0.35)"/>
  `),
  "modern-terra.svg": svg(`
    <rect width="900" height="1200" fill="#e7c3ae"/>
    <path d="M80 210 h740" stroke="#f3e6da" stroke-width="18" stroke-linecap="round"/>
    <path d="M80 210 c40 30 20 70 -10 90" stroke="#c47a62" fill="none" stroke-width="8" stroke-linecap="round"/>
    <rect x="160" y="250" width="580" height="780" rx="4" fill="#f8f1ea"/>
    <rect x="184" y="274" width="532" height="732" fill="none" stroke="#c47a62" stroke-width="1.5"/>
  `),
  "modern-velvet.svg": svg(`
    <defs>
      <linearGradient id="velvet" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1b2438"/>
        <stop offset="1" stop-color="#0e121c"/>
      </linearGradient>
    </defs>
    <rect width="900" height="1200" fill="url(#velvet)"/>
    <rect x="140" y="150" width="620" height="900" fill="none" stroke="#e0c48a" stroke-width="2"/>
    <rect x="156" y="166" width="588" height="868" fill="none" stroke="rgba(224,196,138,0.45)"/>
    <circle cx="680" cy="900" r="46" fill="#7a2e2e"/>
    <circle cx="680" cy="900" r="30" fill="none" stroke="rgba(255,236,210,0.55)"/>
  `),
  "modern-foil.svg": svg(`
    <rect width="900" height="1200" fill="#f3e6c8"/>
    <rect x="120" y="120" width="660" height="960" fill="#2a2118"/>
    <rect x="148" y="148" width="604" height="904" fill="none" stroke="#e0c48a" stroke-width="3"/>
    <rect x="166" y="166" width="568" height="868" fill="none" stroke="rgba(224,196,138,0.45)"/>
    <path d="M250 260 h400 M250 300 h240" stroke="#e0c48a" stroke-width="2"/>
  `),
  "modern-kraft.svg": svg(`
    <defs>
      <pattern id="linen" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="#f3eadc"/>
        <path d="M0 6h12M6 0v12" stroke="rgba(90,70,40,0.08)"/>
      </pattern>
    </defs>
    <rect width="900" height="1200" fill="url(#linen)"/>
    <path d="M450 80 v90" stroke="#6b4520" stroke-width="3"/>
    <circle cx="450" cy="86" r="10" fill="none" stroke="#6b4520" stroke-width="3"/>
    <path d="M170 190 h560 l18 18 v820 l-22 22 H190 l-20 -24 V208 Z" fill="#c4a574"/>
    <rect x="198" y="230" width="504" height="760" fill="none" stroke="#6b4520" stroke-dasharray="6 5"/>
  `),
};

for (const [name, markup] of Object.entries(files)) writeFileSync(join(out, name), markup);
console.log(`wrote ${Object.keys(files).length} modern scenes`);
