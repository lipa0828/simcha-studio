import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";

const out = "/opt/cursor/artifacts";
await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
page.on("console", (msg) => {
  if (msg.type() === "error") console.log("console", msg.text());
});

async function shot(name, width, height) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log("wrote", name);
}

await page.goto("http://127.0.0.1:3463/", { waitUntil: "networkidle0", timeout: 60000 });
const home = await page.evaluate(() => ({
  h1: document.querySelector("h1")?.textContent,
  marquee: document.querySelectorAll(".marquee-card").length,
  pills: document.querySelectorAll(".cat-pills a").length,
  audio: document.querySelectorAll("audio, video").length,
}));
console.log("home", home);
await shot("hero-marquee", 1440, 900);

await page.goto("http://127.0.0.1:3463/c/vach-nacht", { waitUntil: "networkidle0", timeout: 60000 });
const browse = await page.evaluate(() => ({
  cards: document.querySelectorAll(".flat-card").length,
  side: document.querySelectorAll(".side-pills button").length,
}));
console.log("browse", browse);
await page.click(".side-pills button:nth-of-type(2)");
await new Promise((r) => setTimeout(r, 80));
const skel = await page.evaluate(() => document.querySelectorAll(".flat-skel").length);
console.log("skeleton", skel);
await new Promise((r) => setTimeout(r, 400));
await shot("browse-flatlay", 1440, 1100);

await page.setCookie({ name: "simcha_lang", value: "yi", domain: "127.0.0.1" });
await page.goto("http://127.0.0.1:3463/", { waitUntil: "networkidle0", timeout: 60000 });
const dir = await page.evaluate(() => document.documentElement.dir);
console.log("yi dir", dir);
await shot("hero-yiddish", 1440, 900);

await page.deleteCookie({ name: "simcha_lang" });
await page.goto("http://127.0.0.1:3463/editor/vn-flat-linen", { waitUntil: "networkidle0", timeout: 60000 });
const editor = await page.evaluate(() => ({
  tabs: [...document.querySelectorAll(".desk-tabs button")].map((el) => el.textContent),
  preview: document.querySelectorAll(".preview-column").length,
  audio: document.querySelectorAll("audio").length,
  playing: [...document.querySelectorAll("audio, video")].filter((el) => !el.paused).length,
}));
console.log("editor", editor);
await shot("editor-details", 1440, 1000);
await shot("editor-mobile", 390, 844);
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
await page.evaluate(() => {
  const tabs = [...document.querySelectorAll(".desk-tabs button")];
  const style = tabs.find((el) => /Style/.test(el.textContent || ""));
  style?.click();
});
await new Promise((r) => setTimeout(r, 300));
const fonts = await page.evaluate(() => document.querySelectorAll(".font-option").length);
console.log("fonts", fonts);
await shot("editor-fonts", 1440, 1000);

await browser.close();
