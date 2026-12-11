import { leafCategories, occasionCategories } from "./categories";
import { PANEL_PRESETS } from "./design-build";
import { INVITATION_RULES } from "./invitation-copy.mjs";
import { HEBREW_FONTS } from "./fields";

export type AiConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  imageModel: string;
};

function defaultImageModel(baseUrl: string, hasKey: boolean): string {
  if (!hasKey) return "";
  let host = baseUrl.toLowerCase();
  try {
    host = new URL(baseUrl).host.toLowerCase();
  } catch {
    host = baseUrl.toLowerCase();
  }
  if (host.includes("openai.com")) return "gpt-image-1";
  if (host.includes("googleapis.com") || host.includes("generativelanguage")) return "imagen-3.0-generate-002";
  if (host === "x.ai" || host.endsWith(".x.ai")) return "grok-2-image";
  return "";
}

export function aiConfig(): AiConfig {
  const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").trim().replace(/\/$/, "");
  const apiKey = (process.env.AI_API_KEY || "").trim();
  return {
    apiKey,
    baseUrl: base,
    model: (process.env.AI_MODEL || "gpt-4o-mini").trim(),
    imageModel: (process.env.AI_IMAGE_MODEL || defaultImageModel(base, Boolean(apiKey))).trim(),
  };
}

export function aiConfigured(): boolean {
  return Boolean(aiConfig().apiKey);
}

/** Local stand-in for tests. Never active in a production image. */
export function aiMockEnabled(): boolean {
  return process.env.AI_MOCK === "1" && process.env.NODE_ENV !== "production";
}

export function assistantReady(): boolean {
  return aiConfigured() || aiMockEnabled();
}

export function baseHost(): string {
  try {
    return new URL(aiConfig().baseUrl).host;
  } catch {
    return aiConfig().baseUrl;
  }
}

const categoryList = [...leafCategories, ...occasionCategories].map((category) => category.slug).join(", ");

export function systemPrompt(): string {
  return [
    "You are the design assistant for Simcha Studio, a Hebrew simcha-card site.",
    "The owner writes in English, Hebrew, or Yiddish. Reply in the same language, in the reply field.",
    "You only change designs by returning JSON. The server builds a real card from each action and shows a preview. Nothing you create is public until the owner presses Publish.",
    "Never copy another company's logo, lettering, or artwork. Backgrounds are either an original still life with no text, or one of the site's own panel presets.",
    `Categories: ${categoryList}.`,
    `Panel presets: ${PANEL_PRESETS.join(", ")}.`,
    `Fonts: ${HEBREW_FONTS.join(", ")}.`,
    "Return one JSON object and nothing else:",
    '{"reply":"short note","actions":[{"op":"create","count":1,"category":"chanukah","name":"Gold Chanukah","preset":"navy-gold","background":"panel","photoPrompt":"","wording":{"title":"חנוכה"}},{"op":"edit","match":"Ivory Rule","preset":"navy-gold","font":"Frank Ruhl Libre","color":"#f7f1e4","wording":{"title":{"chassidish":"חתונה","ashkenaz":"חתונה","short":"חתונה"}}},{"op":"hide","match":"Dusk Canopy"},{"op":"delete","match":"exact design name"},{"op":"ideas","ideas":[{"title":"Gold upsherin","brief":"why","category":"upsherin","preset":"navy-gold"}]}]}',
    "Use hide to take a design off the shelf. It can be undone. Use delete only when the owner asks to erase it; the server will ask them to confirm.",
    "match is the design name, id, or a short description such as 'purple wedding'. If you are not sure which card, ask in reply and return no hide or delete action.",
    "count is 1 to 6. wording may override title, kicker, or body. When you write wording, follow this:",
    INVITATION_RULES,
    "background photo only when they ask for a picture. photoPrompt describes an original still life with no letters and no logo. Otherwise use background panel.",
    "For idea requests, return op ideas only, grounded in the customer notes in the user message.",
  ].join("\n");
}

export type ChatContent = string | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } }>;
type ChatMessage = { role: "system" | "user" | "assistant"; content: ChatContent };

function asText(content: ChatContent | undefined): string {
  if (!content) return "";
  if (typeof content === "string") return content;
  return content.filter((part) => part.type === "text").map((part) => part.text).join("\n");
}

export async function completeChat(messages: ChatMessage[]): Promise<string> {
  if (aiMockEnabled()) return mockReply(messages);
  const cfg = aiConfig();
  if (!cfg.apiKey) {
    throw new Error("Set AI_API_KEY on the server to use the design assistant.");
  }
  const body = {
    model: cfg.model,
    temperature: 0.4,
    messages,
  };
  let response = await postJson(`${cfg.baseUrl}/chat/completions`, cfg.apiKey, {
    ...body,
    response_format: { type: "json_object" },
  });
  if (response.status === 400) {
    response = await postJson(`${cfg.baseUrl}/chat/completions`, cfg.apiKey, body);
  }
  if (!response.ok) {
    const detail = await errorDetail(response);
    throw new Error(detail);
  }
  const data = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("The model returned an empty reply.");
  return content;
}

export async function generateBackground(prompt: string): Promise<Buffer | null> {
  const cfg = aiConfig();
  if (!cfg.apiKey || !cfg.imageModel || aiMockEnabled()) return null;
  const safe = [
    prompt.replace(/\s+/g, " ").slice(0, 600),
    "Original still-life painting for a private invitation.",
    "No letters, no words, no calligraphy, no logo, no watermark, no brand mark.",
    "Do not copy any existing card company or its artwork.",
  ].join(" ");
  // xAI's image endpoint rejects size and quality. Send only model and prompt.
  const response = await postJson(`${cfg.baseUrl}/images/generations`, cfg.apiKey, {
    model: cfg.imageModel,
    prompt: safe,
  });
  if (!response.ok) return null;
  return readImagePayload(await response.json(), cfg.baseUrl);
}

export async function imageBufferFromJson(data: unknown): Promise<Buffer | null> {
  return readImagePayload(data as {
    data?: { b64_json?: string; b64?: string; url?: string }[];
    b64_json?: string;
    url?: string;
  }, aiConfig().baseUrl);
}

async function readImagePayload(data: {
  data?: { b64_json?: string; b64?: string; url?: string }[];
  b64_json?: string;
  url?: string;
}, baseUrl: string): Promise<Buffer | null> {
  const first = data.data?.[0];
  const b64 = first?.b64_json || first?.b64 || data.b64_json;
  if (typeof b64 === "string" && b64.length > 32 && b64.length < 12_000_000) return Buffer.from(b64, "base64");
  const imageUrl = first?.url || data.url;
  if (typeof imageUrl !== "string") return null;
  return fetchAllowedImage(imageUrl, baseUrl);
}

async function fetchAllowedImage(imageUrl: string, baseUrl: string): Promise<Buffer | null> {
  let parsed: URL;
  let api: URL;
  try {
    parsed = new URL(imageUrl);
    api = new URL(baseUrl);
  } catch {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const allowed = host === api.hostname.toLowerCase() || host === "x.ai" || host.endsWith(".x.ai");
  if (parsed.protocol !== "https:" || !allowed) return null;
  const image = await fetch(parsed, { signal: AbortSignal.timeout(30000), redirect: "follow" });
  if (!image.ok) return null;
  const type = image.headers.get("content-type") || "";
  if (!type.startsWith("image/")) return null;
  const bytes = Buffer.from(await image.arrayBuffer());
  if (bytes.length < 32 || bytes.length > 8_000_000) return null;
  return bytes;
}

async function postJson(url: string, apiKey: string, body: unknown): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(50000),
  });
}

async function errorDetail(response: Response): Promise<string> {
  let message = "";
  try {
    const body = (await response.json()) as { error?: { message?: string } | string };
    message = typeof body.error === "string" ? body.error : body.error?.message || "";
  } catch {
    message = "";
  }
  const clean = message.replace(/\s+/g, " ").slice(0, 180);
  if (response.status === 401) return "The AI key was rejected. Check AI_API_KEY.";
  if (response.status === 404) return "The AI endpoint or model was not found. Check AI_BASE_URL and AI_MODEL.";
  return clean ? `The AI request failed (${response.status}): ${clean}` : `The AI request failed (${response.status}).`;
}

const categoryWords: { slug: string; words: string[] }[] = [
  { slug: "shalom-zachor", words: ["shalom zachor", "shalom-zachor", "שלום זכר"] },
  { slug: "vach-nacht", words: ["vach nacht", "vach-nacht", "וואך נאכט", "vachnacht"] },
  { slug: "bris", words: ["bris", "brist", "ברית"] },
  { slug: "pidyon-haben", words: ["pidyon", "פדיון"] },
  { slug: "shabbos-schedule", words: ["shabbos schedule", "shabbos times", "לוח שבת"] },
  { slug: "kiddush", words: ["kiddush", "it's a girl", "its a girl", "girl", "קידוש", "בת"] },
  { slug: "upsherin", words: ["upsherin", "opshiren", "אפשערן", "upsheren"] },
  { slug: "bar-mitzvah", words: ["bar mitzvah", "bar-mitzvah", "בר מצוה", "barmitzvah"] },
  { slug: "tenoyim", words: ["tenoyim", "tannaim", "תנאים"] },
  { slug: "vort", words: ["vort", "ווארט"] },
  { slug: "lchaim", words: ["lchaim", "l'chaim", "לחיים"] },
  { slug: "bavarfen", words: ["bavarfen", "aufruf", "אויפרוף"] },
  { slug: "wedding", words: ["wedding", "chuppah", "chasanah", "חתונה"] },
  { slug: "sheva-brachos", words: ["sheva", "שבע ברכות"] },
  { slug: "chanukah", words: ["chanukah", "hanukkah", "chanuka", "חנוכה"] },
  { slug: "purim", words: ["purim", "פורים"] },
  { slug: "yom-tov", words: ["yom tov", "yom-tov", "יום טוב", "yomtov"] },
];

function findCategory(text: string): string | null {
  const hay = text.toLowerCase();
  for (const category of categoryWords) {
    if (category.words.some((word) => hay.includes(word))) return category.slug;
  }
  return null;
}

function findPreset(text: string): string {
  const hay = text.toLowerCase();
  if (/purple|plum/.test(hay)) return "plum-gold";
  if (/emerald|green/.test(hay)) return "emerald-gold";
  if (/blush|pink|rose/.test(hay)) return "blush-frame";
  if (/ivory|cream/.test(hay)) return "ivory-double";
  if (/parchment/.test(hay)) return "parchment";
  if (/torn|slate/.test(hay)) return "torn-slate";
  if (/gold|navy/.test(hay)) return "navy-gold";
  return "navy-gold";
}

function mockReply(messages: ChatMessage[]): string {
  const system = asText(messages.find((message) => message.role === "system")?.content);
  const user = asText([...messages].reverse().find((message) => message.role === "user")?.content);
  if (system.includes("Extract simcha-card details")) {
    if (/[\u0590-\u05FF]/.test(user)) {
      return JSON.stringify({
        category: "shalom-zachor",
        names: "Horowitz",
        father: "Chaim",
        when: "פרשת Parshat Miketz",
        time: "half an hour after Maariv",
        language: "hebrew",
        style: "",
      });
    }
    return JSON.stringify({ category: "", names: "", father: "", mother: "", when: "", place: "", address: "", time: "", language: "", style: "" });
  }
  const request = user.split(/\n\n/).pop() || user;
  const hay = request.toLowerCase();
  if (/customer request|suggest new design|ideas from/.test(hay)) {
    const category = findCategory(request) || "upsherin";
    return JSON.stringify({
      reply: "Here are a few designs suggested by the notes customers left.",
      actions: [
        {
          op: "ideas",
          ideas: [
            {
              title: `Requested ${category} card`,
              brief: "A customer asked for something in this category. A gold panel keeps it formal and original.",
              category,
              preset: "navy-gold",
            },
            {
              title: "Second parchment version",
              brief: "A quieter parchment panel for the same occasion, so the shelf is not only one look.",
              category,
              preset: "parchment",
            },
          ],
        },
      ],
    });
  }
  const countMatch = hay.match(/\b(\d+)\b/);
  const creating = /add|make|create|new design|צור|לייג|מאַך/.test(hay);
  const removing = /remove|hide|take off|אַראָפּ|הסר/.test(hay);
  const erasing = /delete|erase|מחק/.test(hay) && !removing;
  const editing = /edit|change|recolor|font|wording|שנה/.test(hay) && !creating;
  const actions: unknown[] = [];
  if (creating) {
    const count = Math.min(6, Math.max(1, countMatch ? Number(countMatch[1]) : 1));
    actions.push({
      op: "create",
      count,
      category: findCategory(request) || "chanukah",
      name: /gold/.test(hay) ? "Gold Request" : "New Request",
      preset: findPreset(request),
      background: /photo|picture|photograph/.test(hay) ? "photo" : "panel",
      photoPrompt: "A quiet original still life in gold and ivory, empty of lettering.",
    });
  }
  if (removing || erasing) {
    const match = request.replace(/^[\s\S]*?(remove|hide|delete|erase|take off|הסר|מחק)\s+/i, "").trim() || request;
    actions.push({ op: erasing ? "delete" : "hide", match });
  }
  if (editing) {
    actions.push({
      op: "edit",
      match: request.replace(/^[\s\S]*?(edit|change)\s+/i, "").trim() || request,
      preset: findPreset(request),
      color: /gold/.test(hay) ? "#e7d3a1" : undefined,
    });
  }
  if (actions.length === 0) {
    return JSON.stringify({
      reply: "Tell me which design to add, change, or take off the shelf. I can also read the customer messages and suggest a few.",
      actions: [],
    });
  }
  return JSON.stringify({
    reply: "I prepared that on the desk. Nothing new goes on the site until you publish it.",
    actions,
  });
}
