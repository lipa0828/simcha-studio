import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const port = 3457;
const base = `http://127.0.0.1:${port}`;
const dataDir = mkdtempSync(path.join(tmpdir(), "simcha-ai-"));
const password = "studio-desk-test";

writeFileSync(
  path.join(dataDir, "messages.json"),
  JSON.stringify([
    {
      id: "m1",
      at: new Date().toISOString(),
      name: "Rifka",
      email: "rifka@example.com",
      simcha: "Upsherin",
      message: "Do you have another upsherin design, something gold?",
    },
  ]),
);

function freePort() {
  try {
    spawnSync("fuser", ["-k", `${port}/tcp`], { stdio: "ignore" });
  } catch {
    // The port is already free.
  }
}

function start(mock) {
  freePort();
  const env = {
    ...process.env,
    ADMIN_PASSWORD: password,
    DATA_DIR: dataDir,
    PORT: String(port),
    NODE_ENV: "development",
    AI_MOCK: mock ? "1" : "",
    AI_API_KEY: "",
    AI_IMAGE_MODEL: "",
  };
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "-p", String(port)], {
    cwd: process.cwd(),
    env,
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
      const response = await fetch(`${base}/admin`);
      if (response.ok && /Ready|compiled|Design assistant|Admin/.test(readLog() + (await response.text()))) return;
    } catch {
      // Server still booting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Dev server did not start.\n${readLog().slice(-2000)}`);
}

async function login() {
  const response = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!response.ok) throw new Error(`login failed ${response.status}`);
  const cookie = response.headers.getSetCookie?.() || [];
  const raw = cookie.map((item) => item.split(";")[0]).join("; ");
  if (!raw) throw new Error("no admin cookie");
  return raw;
}

async function post(cookie, body) {
  const response = await fetch(`${base}/api/admin/ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: cookie },
    body: JSON.stringify(body),
  });
  const payload = await response.json();
  return { status: response.status, payload };
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function stop(child) {
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

function stopped(child) {
  return new Promise((resolve) => {
    if (child.exitCode !== null || child.signalCode !== null) return resolve();
    child.on("exit", resolve);
    setTimeout(resolve, 8000);
  });
}

async function main() {
  let server = start(false);
  try {
    await waitReady(server.readLog);
    const cookie = await login();
    const locked = await fetch(`${base}/api/admin/ai`);
    assert(locked.status === 401, "assistant must require the admin cookie");
    const noKey = await post(cookie, { action: "chat", message: "add a Chanukah design in gold" });
    assert(noKey.payload.error && /AI_API_KEY/.test(noKey.payload.error), `expected a missing-key message, got ${JSON.stringify(noKey.payload.error)}`);
    assert((noKey.payload.drafts || []).length === 0, "a missing key must not create a draft");
    const home = await fetch(`${base}/`);
    assert(home.status === 200, "home should stay up with no AI key");
    assert(!(await home.text()).includes("Gold Request"), "unpublished name must not be on the home page");
  } finally {
    stop(server.child);
    await stopped(server.child);
  }

  server = start(true);
  try {
    await waitReady(server.readLog);
    const cookie = await login();
    const created = await post(cookie, { action: "chat", message: "add a Chanukah design in gold" });
    assert(created.payload.configured === true, `mock assistant should be on, error=${created.payload.error || ""}`);
    assert(created.payload.drafts?.length === 1, `expected one draft, got ${created.payload.drafts?.length}. ${created.payload.error || created.payload.chat?.at(-1)?.content || ""}`);
    const draft = created.payload.drafts[0];
    assert(draft.template.category === "chanukah", "draft category");
    assert(draft.template.art.kind === "panel", "panel background without an image model");
    assert(draft.template.art.preset === "navy-gold", "gold maps to the navy-gold panel");
    const chanukahBefore = await (await fetch(`${base}/c/chanukah`)).text();
    assert(!chanukahBefore.includes(draft.template.name), "draft must not be public before publish");

    const published = await post(cookie, { action: "publish", id: draft.id });
    assert(published.payload.drafts?.length === 0, "publish clears the preview");
    const chanukahAfter = await (await fetch(`${base}/c/chanukah`)).text();
    assert(chanukahAfter.includes(draft.template.name), "published card is on the Chanukah shelf");

    const undone = await post(cookie, { action: "undo" });
    assert(undone.payload.drafts?.some((item) => item.id === draft.id), "undo returns the card to preview");
    const chanukahUndone = await (await fetch(`${base}/c/chanukah`)).text();
    assert(!chanukahUndone.includes(draft.template.name), "undo takes the card back off the shelf");

    const several = await post(cookie, { action: "chat", message: "make 3 more upsherin designs" });
    const upsherinDrafts = (several.payload.drafts || []).filter((item) => item.template.category === "upsherin");
    assert(upsherinDrafts.length === 3, `expected 3 upsherin drafts, got ${upsherinDrafts.length}`);

    const hidden = await post(cookie, { action: "chat", message: "remove the purple wedding card" });
    assert((hidden.payload.hidden || []).length === 0, "purple wedding is ambiguous and must not hide a card");
    assert(/couldn't find|more than one/i.test(hidden.payload.chat.at(-1).content), "the reply should say it did not pick a card");

    const hideIvory = await post(cookie, { action: "chat", message: "hide wd-ivory" });
    assert(hideIvory.payload.hidden?.some((item) => item.id === "wd-ivory"), "hiding by id archives the ivory wedding card");
    const wedding = await (await fetch(`${base}/c/wedding`)).text();
    assert(!wedding.includes("Ivory Rule"), "hidden wedding card leaves the shelf");
    const restored = await post(cookie, { action: "unhide", id: "wd-ivory" });
    assert(!restored.payload.hidden?.some((item) => item.id === "wd-ivory"), "undo hide restores it");

    const ideas = await post(cookie, { action: "ideas" });
    assert((ideas.payload.ideas || []).length >= 1, "customer notes produce ideas");
    const idea = ideas.payload.ideas[0];
    const fromIdea = await post(cookie, { action: "create-idea", ideaId: idea.id });
    assert(fromIdea.payload.drafts?.some((item) => item.template.name === idea.title), "create this makes a preview");

    const pending = await post(cookie, { action: "chat", message: "delete wd-ivory" });
    assert(pending.payload.pendingDeletes?.some((item) => item.id === "wd-ivory"), "delete waits for confirm");
    const stillThere = await (await fetch(`${base}/c/wedding`)).text();
    assert(stillThere.includes("Ivory Rule"), "unconfirmed delete stays on the shelf");
    const removed = await post(cookie, { action: "confirm-delete", id: "wd-ivory" });
    const afterDelete = await (await fetch(`${base}/c/wedding`)).text();
    assert(!afterDelete.includes("Ivory Rule"), "confirmed delete leaves the shelf");
    const broughtBack = await post(cookie, { action: "undo" });
    assert(!broughtBack.payload.error, broughtBack.payload.error || "undo delete");
    const afterUndo = await (await fetch(`${base}/c/wedding`)).text();
    assert(afterUndo.includes("Ivory Rule"), "undo puts the builtin card back");

    console.log("design assistant checks passed");
  } finally {
    stop(server.child);
    await stopped(server.child);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
