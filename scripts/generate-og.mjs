/**
 * Pre-render WhatsApp / Open Graph JPEGs (1200×630, under 300 KB).
 *
 * Output is committed under public/og and app/ so the Docker image serves
 * real image files (image/jpeg, no redirect, no auth). Regenerating needs
 * Chrome; the production image does not run this script.
 *
 *   npm run og
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import puppeteer from "puppeteer-core";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const templates = JSON.parse(fs.readFileSync(path.join(root, "content/templates.json"), "utf8"));

const SAMPLES = {
  family: "הורוביץ",
  father: "חיים יעקב",
  mother: "פייגא מלכה",
  mechutan: "יוסף דוד",
  mechutenes: "רחל לאה",
  child: "מנחם מענדל",
  chosson: "יעקב יוסף",
  kallah: "שרה מלכה",
  sandak: "הרב אברהם כהן",
  mohel: "ר׳ שמעון מילער",
  kohen: "ר׳ חיים כהן",
  parsha: "מקץ",
  hebrewDate: "יום ראשון, ג׳ כסלו",
  time: "חצי שעה אחר מעריב",
  place: "בית מדרש אהל יעקב",
  address: "48 Humboldt Street, Brooklyn, NY",
  shul: "בית המדרש הגדול",
  free1: "",
  free2: "",
};

const styleLabels = {
  moody: "Moody photo",
  floral: "Floral",
  formal: "Formal",
  parchment: "Parchment",
  torn: "Torn paper",
};

const categories = [
  { slug: "its-a-boy", label: "It's a Boy", hebrew: "בן זכר", blurb: "Shalom zachor, vach nacht, bris, and pidyon haben.", children: ["shalom-zachor", "vach-nacht", "bris", "pidyon-haben"] },
  { slug: "kiddush", label: "It's a Girl / Kiddush", hebrew: "קידוש", blurb: "A kiddush for a new daughter." },
  { slug: "upsherin", label: "Upsherin", hebrew: "אפשערן", blurb: "The third birthday, a first haircut, a kippah and tzitzis." },
  { slug: "bar-mitzvah", label: "Bar Mitzvah", hebrew: "בר מצוה", blurb: "Tefillin, the aliyah, and the Shabbos seudah." },
  { slug: "tenoyim-vort", label: "Tenoyim / Vort", hebrew: "תנאים", blurb: "Tenoyim, a vort, or a l'chaim.", children: ["tenoyim", "vort", "lchaim"] },
  { slug: "bavarfen", label: "Bavarfen", hebrew: "אויפרוף", blurb: "The aufruf Shabbos, when the chosson is called to the Torah." },
  { slug: "wedding", label: "Wedding", hebrew: "חתונה", blurb: "A chuppah card for both families." },
  { slug: "sheva-brachos", label: "Sheva Brachos", hebrew: "שבע ברכות", blurb: "A card for one of the seven nights." },
  { slug: "shalom-zachor", label: "Shalom Zachor", hebrew: "שלום זכר", blurb: "Friday night after a boy is born." },
  { slug: "vach-nacht", label: "Vach Nacht", hebrew: "וואך נאכט", blurb: "The night before the bris." },
  { slug: "bris", label: "Bris", hebrew: "ברית מילה", blurb: "Bris milah, with room for the sandak and the mohel." },
  { slug: "pidyon-haben", label: "Pidyon Haben", hebrew: "פדיון הבן", blurb: "Redeeming a firstborn son." },
  { slug: "tenoyim", label: "Tenoyim", hebrew: "תנאים", blurb: "Signing tenoyim." },
  { slug: "vort", label: "Vort", hebrew: "ווארט", blurb: "The vort seudah." },
  { slug: "lchaim", label: "L'chaim", hebrew: "לחיים", blurb: "A l'chaim for a new engagement." },
  { slug: "chanukah", label: "Chanukah", hebrew: "חנוכה", blurb: "A correct eight-branch chanukiah, plus the shamash." },
  { slug: "purim", label: "Purim", hebrew: "פורים", blurb: "A seudah card, hamantaschen on the table." },
  { slug: "yom-tov", label: "Yom Tov", hebrew: "יום טוב", blurb: "A card for a yom tov meal." },
];

function assertCategoriesMatchSource() {
  const source = fs.readFileSync(path.join(root, "lib/categories.ts"), "utf8");
  const slugs = [...source.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]);
  const ours = new Set(categories.map((category) => category.slug));
  for (const slug of slugs) {
    if (!ours.has(slug)) throw new Error(`Add category ${slug} to scripts/generate-og.mjs`);
  }
  for (const template of templates) {
    if (!ours.has(template.category)) throw new Error(`Template ${template.id} category ${template.category} has no OG category`);
  }
}

function fillLine(line, values) {
  const keys = [...line.matchAll(/\{(\w+)\}/g)].map((match) => match[1]);
  if (keys.length && keys.some((key) => !String(values[key] || "").trim())) return "";
  return line.replace(/\{(\w+)\}/g, (_, key) => String(values[key] || "").trim());
}

function sampleState(template) {
  const values = {};
  for (const key of template.fields) {
    if (key === "child" && template.category === "kiddush") values[key] = "חנה רבקה";
    else values[key] = SAMPLES[key] || "";
  }
  return { values, nusach: "chassidish", scale: 1, globalColor: null, overrides: {} };
}

function resolveBlocks(template, state) {
  const resolved = [];
  for (const block of template.blocks) {
    const raw = block.nusach[state.nusach] ?? block.nusach.chassidish ?? "";
    const text = raw
      .split("\n")
      .map((line) => fillLine(line, state.values))
      .filter((line) => line.trim().length > 0)
      .join("\n");
    if (!text.trim()) continue;
    resolved.push({ ...block, text });
  }
  return resolved;
}

function esc(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

const dataUris = new Map();
function dataUri(publicPath, mime) {
  if (dataUris.has(publicPath)) return dataUris.get(publicPath);
  const file = path.join(root, "public", publicPath.replace(/^\//, ""));
  const uri = `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
  dataUris.set(publicPath, uri);
  return uri;
}

function fontCss() {
  const faces = [
    ["fraunces", "Fraunces", [500, 600], ["latin"]],
    ["outfit", "Outfit", [400, 500], ["latin"]],
    ["frank-ruhl-libre", "Frank Ruhl Libre", [400, 700], ["hebrew", "latin"]],
    ["suez-one", "Suez One", [400], ["hebrew", "latin"]],
    ["heebo", "Heebo", [400, 700], ["hebrew", "latin"]],
    ["noto-serif-hebrew", "Noto Serif Hebrew", [400, 700], ["hebrew", "latin"]],
    ["bellefair", "Bellefair", [400], ["hebrew", "latin"]],
    ["david-libre", "David Libre", [400], ["hebrew", "latin"]],
    ["noto-rashi-hebrew", "Noto Rashi Hebrew", [400], ["hebrew", "latin"]],
  ];
  const ranges = {
    hebrew: "U+0590-05FF, U+FB1D-FB4F",
    latin: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+2000-206F, U+20AC, U+2122",
  };
  let css = "";
  for (const [dir, family, weights, subsets] of faces) {
    for (const weight of weights) {
      for (const subset of subsets) {
        const file = path.join(root, "node_modules/@fontsource", dir, "files", `${dir}-${subset}-${weight}-normal.woff`);
        if (!fs.existsSync(file)) throw new Error(`Missing font ${file}`);
        const b64 = fs.readFileSync(file).toString("base64");
        css += `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:block;unicode-range:${ranges[subset]};src:url(data:font/woff;base64,${b64}) format("woff");}\n`;
      }
    }
  }
  return css;
}

function cardHtml(template, width, height) {
  const art = template.art;
  const preset = art.kind === "panel" ? art.preset : "none";
  const overlay = art.overlay || "none";
  const photo = art.kind === "photo"
    ? `<img class="card-photo" src="${dataUri(art.bgImage || art.src, "image/jpeg")}" alt="" />`
    : "";
  const torn = art.kind === "panel" && art.preset === "torn-slate" ? `<div class="torn-sheet"></div>` : "";
  const grain = art.kind === "panel" && art.preset === "parchment" ? `<div class="paper-grain"></div>` : "";
  const blocks = resolveBlocks(template, sampleState(template));
  const lines = blocks.map((block) => {
    const rows = block.text.split("\n").map((line) => `<span class="card-line-row" dir="auto">${esc(line)}</span>`).join("");
    return `<div class="card-line" style="top:${block.y}%;width:${block.width}%;color:${block.color};font-family:'${block.font}','Frank Ruhl Libre','Noto Serif Hebrew',serif;font-size:${block.size}cqw;font-weight:${block.weight};letter-spacing:${block.tracking};line-height:${block.lineHeight}">${rows}</div>`;
  }).join("");
  return `<article class="card kind-${art.kind} preset-${preset} overlay-${overlay}" lang="he" style="width:${width}px;height:${height}px">${photo}${torn}${grain}<div class="card-scrim"></div><div class="card-frame"></div>${lines}</article>`;
}

function byId(id) {
  const template = templates.find((item) => item.id === id);
  if (!template) throw new Error(`Missing template ${id}`);
  return template;
}

function templatesFor(category) {
  if (category.children?.length) {
    const children = new Set(category.children);
    return templates.filter((template) => children.has(template.category));
  }
  return templates.filter((template) => template.category === category.slug);
}

function pick(list) {
  return list.find((template) => template.featured && template.art.kind === "photo")
    || list.find((template) => template.art.kind === "photo")
    || list.find((template) => template.featured)
    || list[0];
}

const logo = `<svg class="logo" viewBox="0 0 32 32" width="42" height="42" aria-hidden="true"><circle cx="16" cy="16" r="14.2" fill="none" stroke="#e0c48a" stroke-width="1.2"/><path d="M9 21.2V14.2c0-3.9 3.1-6.4 7-6.4s7 2.5 7 6.4v7" fill="none" stroke="#e0c48a" stroke-width="1.35"/><path d="M16 8.2v13" fill="none" stroke="#e0c48a" stroke-width="1.2"/></svg>`;

function layoutCss() {
  return `
    html, body { margin: 0; width: 1200px; height: 630px; background: #1c1a17; }
    .og {
      width: 1200px; height: 630px; display: flex; align-items: stretch; overflow: hidden; position: relative;
      background:
        radial-gradient(820px 520px at 92% 48%, rgba(176,137,72,0.22), transparent 62%),
        linear-gradient(155deg, #2c2824 0%, #1c1a17 46%, #12100e 100%);
      color: #f7f1e6;
    }
    .og:before {
      content: ""; position: absolute; inset: 20px; border: 1px solid rgba(224,196,138,0.38); pointer-events: none; z-index: 3;
    }
    .copy { width: 640px; padding: 64px 36px 64px 72px; display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 2; }
    .brand { display: flex; align-items: center; gap: 12px; margin: 0 0 22px; }
    .brand strong { display: block; font-family: Fraunces, serif; font-weight: 600; font-size: 22px; letter-spacing: 0.14em; text-transform: uppercase; color: #f7f1e6; }
    .kicker { font-family: Outfit, sans-serif; letter-spacing: 0.18em; text-transform: uppercase; font-size: 15px; color: #b08948; margin: 0 0 12px; }
    .og h1 { font-family: Fraunces, serif; font-weight: 600; font-size: 58px; line-height: 1.02; letter-spacing: -0.03em; margin: 0 0 12px; max-width: 520px; color: #f7f1e6; text-wrap: balance; }
    .og h1.lg { font-size: 48px; }
    .og h1.xl { font-size: 42px; }
    .hebrew { font-family: "Frank Ruhl Libre", "Noto Serif Hebrew", serif; font-size: 34px; line-height: 1.2; color: #e0c48a; margin: 0 0 16px; text-align: left; unicode-bidi: isolate; }
    .desc { font-family: Outfit, sans-serif; font-size: 22px; line-height: 1.35; color: #d9d0c3; margin: 0; max-width: 480px; }
    .pill { display: inline-block; align-self: flex-start; margin-top: 22px; border: 1px solid rgba(224,196,138,0.75); color: #e0c48a; border-radius: 999px; padding: 8px 16px; font-family: Outfit, sans-serif; font-size: 15px; letter-spacing: 0.12em; text-transform: uppercase; }
    .stage { width: 560px; position: relative; z-index: 2; }
    .stage.solo { display: flex; align-items: center; justify-content: center; }
    .stage.duo .front { position: absolute; left: 28px; top: 108px; z-index: 2; }
    .stage.duo .back { position: absolute; right: 42px; top: 64px; transform: rotate(6.5deg); z-index: 1; }
    .og .card { box-shadow: 0 28px 54px rgba(0,0,0,0.42); }
  `;
}

function baseCss() {
  let css = fs.readFileSync(path.join(root, "app/globals.css"), "utf8");
  css = css.replaceAll('url("/art/noise.svg")', `url("${dataUri("/art/noise.svg", "image/svg+xml")}")`);
  return fontCss() + css + layoutCss();
}

function titleClass(title) {
  if (title.length > 28) return "xl";
  if (title.length > 18) return "lg";
  return "";
}

function sceneHtml(scene, css) {
  const duo = scene.cards.length > 1;
  const front = byId(scene.cards[0]);
  const frontSize = duo ? [330, 440] : [400, 533];
  let stage = `<div class="stage solo"><div class="slot">${cardHtml(front, frontSize[0], frontSize[1])}</div></div>`;
  if (duo) {
    const back = byId(scene.cards[1]);
    stage = `<div class="stage duo"><div class="back">${cardHtml(back, 286, 381)}</div><div class="front">${cardHtml(front, frontSize[0], frontSize[1])}</div></div>`;
  }
  const hebrew = scene.hebrew ? `<p class="hebrew" lang="he">${esc(scene.hebrew)}</p>` : "";
  const pill = scene.pill ? `<span class="pill">${esc(scene.pill)}</span>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${css}</style></head><body>
    <div class="og">
      <div class="copy">
        <div class="brand">${logo}<strong>Simcha Studio</strong></div>
        <p class="kicker">${esc(scene.kicker)}</p>
        <h1 class="${titleClass(scene.title)}">${esc(scene.title)}</h1>
        ${hebrew}
        <p class="desc">${esc(scene.description)}</p>
        ${pill}
      </div>
      ${stage}
    </div>
  </body></html>`;
}

function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 8) {
    if (buf[i] !== 0xff) break;
    const marker = buf[i + 1];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("JPEG size marker missing");
}

function pngIco(images) {
  const count = images.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  let offset = 6 + 16 * count;
  const entries = images.map(({ png, size }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

async function shootJpeg(page, html, file) {
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "load" });
  const missing = await page.evaluate(async () => {
    await Promise.all([...document.fonts].map((face) => face.load().catch(() => null)));
    await document.fonts.ready;
    const faces = [
      '600 32px "Fraunces"',
      '400 32px "Outfit"',
      '400 32px "Frank Ruhl Libre"',
      '700 32px "Frank Ruhl Libre"',
      '400 32px "Suez One"',
      '400 32px "Heebo"',
      '400 32px "Noto Serif Hebrew"',
      '400 32px "Bellefair"',
      '400 32px "David Libre"',
      '400 32px "Noto Rashi Hebrew"',
    ];
    return faces.filter((face) => !document.fonts.check(face));
  });
  if (missing.length) throw new Error(`Fonts failed to load for ${file}: ${missing.join(", ")}`);
  let quality = 78;
  let buf = await page.screenshot({ type: "jpeg", quality, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  while (buf.length > 280 * 1024 && quality > 50) {
    quality -= 6;
    buf = await page.screenshot({ type: "jpeg", quality, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  }
  const size = jpegSize(buf);
  if (size.width !== 1200 || size.height !== 630) {
    throw new Error(`${file} is ${size.width}x${size.height}`);
  }
  if (buf.length > 300 * 1024) throw new Error(`${file} is ${buf.length} bytes`);
  if (buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error(`${file} is not a JPEG`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
  return { bytes: buf.length, quality };
}

function iconHtml(px) {
  const stroke = px <= 32 ? 1.8 : 1.25;
  return `<!doctype html><html><head><style>
    html, body { margin: 0; width: ${px}px; height: ${px}px; background: #1c1a17; }
    body { display: flex; align-items: center; justify-content: center; }
  </style></head><body>
    <svg viewBox="0 0 32 32" width="${Math.round(px * 0.68)}" height="${Math.round(px * 0.68)}" aria-hidden="true">
      <circle cx="16" cy="16" r="14.2" fill="none" stroke="#e0c48a" stroke-width="${stroke}"/>
      <path d="M9 21.2V14.2c0-3.9 3.1-6.4 7-6.4s7 2.5 7 6.4v7" fill="none" stroke="#e0c48a" stroke-width="${stroke + 0.15}"/>
      <path d="M16 8.2v13" fill="none" stroke="#e0c48a" stroke-width="${stroke}"/>
    </svg>
  </body></html>`;
}

async function shootPng(page, px) {
  await page.setViewport({ width: px, height: px, deviceScaleFactor: 1 });
  await page.setContent(iconHtml(px), { waitUntil: "load" });
  const buf = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: px, height: px } });
  if (buf[0] !== 0x89 || buf[1] !== 0x50) throw new Error("icon is not a PNG");
  return buf;
}

function categoryOf(template) {
  return categories.find((category) => category.slug === template.category);
}

function scenes() {
  const list = [];
  list.push({
    file: path.join(root, "public/og/default.jpg"),
    kicker: "Print-ready cards",
    title: "A tzetel for the simcha.",
    hebrew: "סטודיו שמחה",
    description: "Type the names in Hebrew. Download a sharp PNG and a letter-size PDF.",
    cards: ["sz-midnight", "wd-chuppah"],
  });
  for (const category of categories) {
    const designs = templatesFor(category);
    const hero = pick(designs);
    if (!hero) throw new Error(`No design for ${category.slug}`);
    list.push({
      file: path.join(root, "public/og/c", `${category.slug}.jpg`),
      kicker: "Card designs",
      title: category.label,
      hebrew: category.hebrew,
      description: category.blurb,
      pill: `${designs.length} design${designs.length === 1 ? "" : "s"}`,
      cards: [hero.id],
    });
  }
  for (const template of templates) {
    const category = categoryOf(template);
    const style = styleLabels[template.style] || template.style;
    list.push({
      file: path.join(root, "public/og/editor", `${template.id}.jpg`),
      kicker: category ? category.label : "Simcha card",
      title: template.name,
      hebrew: category ? category.hebrew : "",
      description: `${style}. Type the names, then download a PNG and a PDF.`,
      cards: [template.id],
    });
  }
  const pages = [
    { id: "simchas", kicker: "Simchas", title: "Choose the celebration.", hebrew: "שמחות", description: "From a Friday-night shalom zachor to the last sheva brachos.", cards: ["wd-chuppah", "sz-midnight"] },
    { id: "occasions", kicker: "Occasions", title: "Cards for the calendar.", hebrew: "חנוכה", description: "Chanukah with a real chanukiah, plus Purim and yom tov.", cards: ["ch-menorah"] },
    { id: "free", kicker: "Free cards", title: "Every design downloads free.", hebrew: "בחינם", description: "No account and no watermark. PNG and letter-size PDF.", cards: ["sz-midnight", "kg-roses"] },
    { id: "videos", kicker: "Videos", title: "A moving card for the family chat.", hebrew: "וידאו", description: "Original stills, gently in motion. Request a short loop.", cards: ["wd-chuppah"] },
    { id: "contact", kicker: "Contact", title: "Write to the studio.", hebrew: "כתבו לנו", description: "A question about a card, a video, or a design to add.", cards: ["sz-parchment"] },
  ];
  for (const page of pages) {
    list.push({ ...page, file: path.join(root, "public/og/page", `${page.id}.jpg`) });
  }
  return list;
}

async function main() {
  assertCategoriesMatchSource();
  const css = baseCss();
  const chrome = process.env.PUPPETEER_EXECUTABLE_PATH || "/usr/local/bin/google-chrome";
  const browser = await puppeteer.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--font-render-hinting=none"],
  });
  const page = await browser.newPage();
  const rows = [];
  try {
    for (const scene of scenes()) {
      const result = await shootJpeg(page, sceneHtml(scene, css), scene.file);
      rows.push({ file: path.relative(root, scene.file), ...result });
      process.stdout.write(`  ${path.relative(root, scene.file)}  ${(result.bytes / 1024).toFixed(0)} KB  q${result.quality}\n`);
    }
    const apple = await shootPng(page, 180);
    const png32 = await shootPng(page, 32);
    const png16 = await shootPng(page, 16);
    fs.writeFileSync(path.join(root, "app/apple-icon.png"), apple);
    fs.writeFileSync(path.join(root, "public/apple-touch-icon.png"), apple);
    fs.writeFileSync(path.join(root, "app/favicon.ico"), pngIco([{ png: png16, size: 16 }, { png: png32, size: 32 }]));
    fs.writeFileSync(path.join(root, "app/icon.png"), png32);
  } finally {
    await browser.close();
  }
  const biggest = rows.reduce((max, row) => Math.max(max, row.bytes), 0);
  console.log(`Wrote ${rows.length} previews. Largest ${(biggest / 1024).toFixed(0)} KB.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
