import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const out = join(dirname(fileURLToPath(import.meta.url)), "../public/art");
mkdirSync(out, { recursive: true });

function scene({ cloth, tag, stitch, leaf, seal, wheat }) {
  const weave = `
    <pattern id="weave" width="14" height="14" patternUnits="userSpaceOnUse">
      <rect width="14" height="14" fill="${cloth}"/>
      <path d="M0 7h14M7 0v14" stroke="rgba(90,70,40,0.08)" stroke-width="1"/>
    </pattern>`;
  const sprig = leaf
    ? `<g transform="translate(70 980) rotate(-18)">
        <path d="M40 80 C10 40 20 10 70 0 C40 30 50 60 40 80Z" fill="#6d7a52"/>
        <path d="M70 0 C110 20 120 70 80 90 C90 50 80 20 70 0Z" fill="#8a9468"/>
        <path d="M55 70 C40 40 80 30 90 10" stroke="#5c6844" fill="none" stroke-width="2"/>
      </g>`
    : "";
  const grain = wheat
    ? `<g transform="translate(760 140) rotate(16)" stroke="#c6a15b" fill="none" stroke-width="2">
        <path d="M20 160 V20"/>
        <path d="M20 40 q16 -8 8 -20 M20 70 q-16 -8 -8 -20 M20 100 q16 -8 8 -20"/>
      </g>`
    : "";
  const wax = seal
    ? `<g transform="translate(620 860)">
        <circle cx="0" cy="0" r="54" fill="${seal}"/>
        <circle cx="0" cy="0" r="40" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>
        <path d="M-12 4 h24 M0 -14 v28" stroke="rgba(255,248,240,0.8)" stroke-width="3"/>
      </g>`
    : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1200">
  <defs>${weave}</defs>
  <rect width="900" height="1200" fill="url(#weave)"/>
  <g fill="#f7f3ea" stroke="#d9cbb6">
    <circle cx="80" cy="180" r="28"/><circle cx="118" cy="150" r="22"/><circle cx="70" cy="230" r="16"/>
    <circle cx="820" cy="260" r="24"/><circle cx="860" cy="310" r="18"/>
  </g>
  <path d="M430 70 q20 40 0 70" stroke="#8a6a32" fill="none" stroke-width="3"/>
  <path d="M470 70 q-16 36 4 68" stroke="#a67c4e" fill="none" stroke-width="2"/>
  <ellipse cx="450" cy="150" rx="18" ry="8" fill="none" stroke="#6b4520" stroke-width="3"/>
  <rect x="150" y="188" width="600" height="860" rx="18" fill="${tag}"/>
  <rect x="176" y="214" width="548" height="808" rx="8" fill="none" stroke="${stitch}" stroke-width="2" stroke-dasharray="7 6"/>
  ${sprig}${grain}${wax}
</svg>`;
}

const files = {
  "flat-vn-linen.svg": scene({ cloth: "#efe6d6", tag: "#c4a574", stitch: "#6b4520", leaf: true }),
  "flat-br-seal.svg": scene({ cloth: "#e7dcc8", tag: "#b08960", stitch: "#5c3d22", leaf: true, seal: "#7a2e2e" }),
  "flat-sz-espresso.svg": scene({ cloth: "#d7c3a4", tag: "#3a2a1c", stitch: "#e0c48a", leaf: true }),
  "flat-up-wheat.svg": scene({ cloth: "#f3ead4", tag: "#d2b48c", stitch: "#8a6a32", wheat: true }),
  "flat-bm-navy.svg": scene({ cloth: "#243044", tag: "#f4ead8", stitch: "#c6a15b" }),
  "flat-wd-blush.svg": scene({ cloth: "#f3e4e2", tag: "#e7d3c4", stitch: "#8d5a66", leaf: true, seal: "#a14a55" }),
  "flat-sb-glow.svg": scene({ cloth: "#f6e7c8", tag: "#efd7b0", stitch: "#b08948", leaf: true }),
  "flat-vn-deckle.svg": scene({ cloth: "#e8dcc8", tag: "#f4e6c8", stitch: "#8a6840", leaf: true }),
  "flat-br-twine.svg": scene({ cloth: "#efe2cc", tag: "#c9a36a", stitch: "#5a3e24", wheat: true }),
  "flat-sz-cotton.svg": scene({ cloth: "#f7f1e4", tag: "#d8c4a0", stitch: "#8a6a32", leaf: true }),
  "flat-kg-girl.svg": scene({ cloth: "#f6ece8", tag: "#e7d3c4", stitch: "#8d5a66", leaf: true, seal: "#c48890" }),
  "flat-ss-linen.svg": scene({ cloth: "#efe6d6", tag: "#f7f1e4", stitch: "#8a6a32", wheat: true }),
};

for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(out, name), svg);
}
console.log(`wrote ${Object.keys(files).length} flat lays`);
