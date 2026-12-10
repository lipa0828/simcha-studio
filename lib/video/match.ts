import type { MusicChoice, VideoStyleId } from "./catalog";

/** Tags taken from public/music/LICENSE.md. Customers can still pick another track. */
export const TRACK_TAGS = {
  simcha: { mood: "lively simcha", tags: ["joyful", "wedding", "celebration"] },
  niggun: { mood: "calm niggun", tags: ["calm", "slow", "quiet"] },
  hora: { mood: "upbeat hora", tags: ["upbeat", "bar mitzvah", "dance"] },
  elegant: { mood: "elegant", tags: ["formal", "quiet", "slow"] },
} as const;

export type Soundtrack = {
  music: Exclude<MusicChoice, "upload">;
  videoStyle: VideoStyleId;
  reason: string;
};

const UPBEAT = new Set(["bar-mitzvah", "upsherin", "purim"]);
const JOYFUL = new Set(["wedding", "sheva-brachos", "lchaim", "tenoyim", "vort"]);

export function matchSoundtrack(input: { category?: string; style?: string; mood?: string }): Soundtrack {
  const category = input.category || "";
  const style = (input.style || "").toLowerCase();
  const mood = (input.mood || "").toLowerCase();
  const wantsCalm = /calm|quiet|slow|solemn|soft/.test(mood);
  const wantsUpbeat = /upbeat|dance|hora|energy|party/.test(mood);
  const wantsJoy = /joy|wedding|celebrat|gold|festive/.test(mood);
  const modern = input.style === "modern" || style === "moody" || style === "floral";

  if (wantsUpbeat || (!wantsCalm && UPBEAT.has(category))) {
    return {
      music: "hora",
      videoStyle: category === "purim" || modern ? "sparkle" : "reveal",
      reason: "Hora is the upbeat bar mitzvah track, so the card uses a bright entrance.",
    };
  }
  if (!wantsCalm && (JOYFUL.has(category) || wantsJoy)) {
    return {
      music: "simcha",
      videoStyle: "glow",
      reason: "Simcha is the joyful wedding piece, with a slow gold glow around the card.",
    };
  }
  return {
    music: "niggun",
    videoStyle: modern ? "sparkle" : "reveal",
    reason: "Niggun is calm and slow, which suits this card.",
  };
}
