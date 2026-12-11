import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";

const port = 3461;
const base = `http://127.0.0.1:${port}`;
const chrome = process.env.PUPPETEER_EXECUTABLE_PATH || "/usr/bin/google-chrome";

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function start() {
  try {
    spawnSync("fuser", ["-k", `${port}/tcp`], { stdio: "ignore" });
  } catch {
    // The port is already free.
  }
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", String(port)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ADMIN_PASSWORD: "studio-desk-test",
      DATA_DIR: mkdtempSync(path.join(tmpdir(), "simcha-nav-")),
      PORT: String(port),
      NODE_ENV: "development",
    },
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (chunk) => {
    log += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    log += chunk.toString();
  });
  return { child, readLog: () => log };
}

async function waitReady(readLog) {
  const deadline = Date.now() + 90000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/c/bavarfen`);
      if (response.ok) return;
    } catch {
      // Server still booting.
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
  throw new Error(`Nav server did not start.\n${readLog().slice(-1500)}`);
}

async function openMenu(page, name) {
  await page.waitForSelector("button[aria-haspopup='menu']");
  const opened = await page.evaluate((label) => {
    const button = [...document.querySelectorAll("button[aria-haspopup='menu']")].find((node) => (node.textContent || "").includes(label));
    if (!button) return false;
    button.click();
    return true;
  }, name);
  assert(opened, `missing dropdown ${name}`);
  await page.waitForSelector(".cat-menu", { visible: true });
  const expanded = await page.evaluate((label) => {
    const button = [...document.querySelectorAll("button[aria-haspopup='menu']")].find((node) => (node.textContent || "").includes(label));
    return button?.getAttribute("aria-expanded");
  }, name);
  assert(expanded === "true", `${name} should set aria-expanded`);
  const box = await page.$eval(".cat-menu", (node) => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return { top: rect.top, height: rect.height, z: style.zIndex, position: style.position };
  });
  assert(box.height > 40 && box.position === "fixed" && Number(box.z) >= 80, `menu should float above the page, got ${JSON.stringify(box)}`);
}

async function assertNoSound(page, label) {
  const sound = await page.evaluate(() => {
    const audios = [...document.querySelectorAll("audio")];
    const videos = [...document.querySelectorAll("video")];
    return {
      audio: audios.length,
      playing: audios.filter((node) => !node.paused && !node.muted).length + videos.filter((node) => node.autoplay || (!node.paused && !node.muted)).length,
    };
  });
  assert(sound.audio === 0 && sound.playing === 0, `${label} should stay silent, got ${JSON.stringify(sound)}`);
}

async function assertSilent(page, url) {
  await page.setViewport({ width: 1280, height: 900 });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("main, .status-preview, .start-form, .live-page", { timeout: 20000 });
  await new Promise((resolve) => setTimeout(resolve, 700));
  await assertNoSound(page, url);
}

async function main() {
  const { copyrightYear, rightsLine } = await import("../lib/copyright.ts");
  assert(copyrightYear(2026) === "2026", "2026 stays a single year");
  assert(copyrightYear(2025) === "2026", "earlier years still read 2026");
  assert(copyrightYear(2027) === "2026–2027", "from 2027 the line shows the range");
  assert(rightsLine("en") === "All rights reserved", "English rights line");
  assert(rightsLine(undefined) === "All rights reserved", "default rights line is English");
  assert(rightsLine("yi") === "כל הזכויות שמורות" && rightsLine("yi").includes("זכויות"), "Yiddish rights line spelling");
  const server = start();
  let browser;
  try {
    await waitReady(server.readLog);
    browser = await puppeteer.launch({
      executablePath: chrome,
      headless: true,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    await page.goto(`${base}/c/bavarfen`, { waitUntil: "networkidle0" });
    const footer = await page.$eval("footer", (node) => node.innerText);
    assert(footer.includes("© 2026 Simcha Studio · All rights reserved"), `footer rights line, got ${footer}`);

    await openMenu(page, "It's a Boy");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.evaluate(() => document.querySelector(".cat-menu a[href='/c/shalom-zachor']").click()),
    ]);
    assert(page.url().includes("/c/shalom-zachor"), `shalom zachor link, got ${page.url()}`);

    await page.goto(`${base}/c/bavarfen`, { waitUntil: "networkidle0" });
    await openMenu(page, "Tenoyim / Vort");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.evaluate(() => document.querySelector(".cat-menu a[href='/c/vort']").click()),
    ]);
    assert(page.url().includes("/c/vort"), `vort link, got ${page.url()}`);

    await page.goto(`${base}/`, { waitUntil: "networkidle0" });
    await openMenu(page, "It's a Boy");
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector(".cat-menu"));
    const closed = await page.evaluate(() => document.querySelector("button[aria-haspopup='menu']")?.getAttribute("aria-expanded"));
    assert(closed === "false", "Escape closes the menu");

    await openMenu(page, "It's a Boy");
    await page.mouse.click(10, 700);
    await page.waitForFunction(() => !document.querySelector(".cat-menu"));

    for (const [label, href] of [
      ["Simchas", "/simchas"],
      ["Occasions", "/occasions"],
      ["Videos", "/videos"],
      ["Contact Us", "/contact"],
    ]) {
      await page.goto(`${base}/c/bavarfen`, { waitUntil: "networkidle0" });
      await Promise.all([
        page.waitForNavigation({ waitUntil: "networkidle0" }),
        page.evaluate((path) => document.querySelector(`.top-nav a[href='${path}']`).click(), href),
      ]);
      assert(page.url().includes(href), `${label} should open ${href}, got ${page.url()}`);
    }

    await page.setViewport({ width: 390, height: 844 });
    await page.goto(`${base}/c/bavarfen`, { waitUntil: "networkidle0" });
    await page.evaluate(() => document.querySelector(".menu-toggle").click());
    await page.waitForSelector("#site-menu", { visible: true });
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.evaluate(() => document.querySelector("#site-menu a[href='/simchas']").click()),
    ]);
    assert(page.url().includes("/simchas"), "mobile sheet opens Simchas");

    await page.goto(`${base}/`, { waitUntil: "networkidle0" });
    await openMenu(page, "It's a Boy");
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle0" }),
      page.evaluate(() => document.querySelector(".cat-menu a[href='/c/bris']").click()),
    ]);
    assert(page.url().includes("/c/bris"), `touch menu opens bris, got ${page.url()}`);

    await assertSilent(page, `${base}/editor/sz-midnight`);
    await page.evaluate(() => {
      document.querySelector(".phone")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      document.querySelector(".track-swap button")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    await new Promise((resolve) => setTimeout(resolve, 400));
    await assertNoSound(page, "/editor/sz-midnight after a click");
    await assertSilent(page, `${base}/start`);
    const live = await (await fetch(`${base}/api/live`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: "sz-midnight", state: { values: {} } }),
    })).json();
    assert(live.path, "a live page can be opened for the silence check");
    await assertSilent(page, `${base}${live.path}`);

    console.log("nav checks passed");
  } finally {
    await browser?.close();
    try {
      process.kill(-server.child.pid, "SIGTERM");
    } catch {
      server.child.kill("SIGTERM");
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
