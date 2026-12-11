export const VIDEO_STYLES = [
  {
    id: "reveal",
    label: "Reveal",
    blurb: "The card fades in, then each line of the wording appears.",
  },
  {
    id: "glow",
    label: "Glow",
    blurb: "A slow gold halo, then the lines settle together.",
  },
  {
    id: "sparkle",
    label: "Sparkle",
    blurb: "A brighter entrance with a light gold shimmer around the card.",
  },
] as const;

export type VideoStyleId = (typeof VIDEO_STYLES)[number]["id"];

export const MUSIC_TRACKS = [
  { id: "simcha", label: "Simcha", hint: "Lively, for a wedding", src: "/music/simcha.m4a" },
  { id: "niggun", label: "Niggun", hint: "Calm and slow", src: "/music/niggun.m4a" },
  { id: "hora", label: "Hora", hint: "Upbeat, for a bar mitzvah", src: "/music/hora.m4a" },
  { id: "elegant", label: "Elegant", hint: "Quiet and formal", src: "/music/elegant.m4a" },
  { id: "none", label: "No music", hint: "Picture only", src: null },
] as const;

export type MusicTrackId = (typeof MUSIC_TRACKS)[number]["id"];
export type MusicChoice = MusicTrackId | "upload" | `studio:${string}`;

export function isVideoStyle(value: string): value is VideoStyleId {
  return VIDEO_STYLES.some((style) => style.id === value);
}

export function isMusicChoice(value: string): value is MusicChoice {
  return value === "upload" || MUSIC_TRACKS.some((track) => track.id === value) || /^studio:[a-z0-9-]{2,40}$/.test(value);
}

export function styleBlurb(id: VideoStyleId): string {
  return VIDEO_STYLES.find((style) => style.id === id)?.blurb || "";
}
