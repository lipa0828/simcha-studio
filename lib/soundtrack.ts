import { aiMockEnabled, assistantReady, completeChat } from "./ai";
import { plainText } from "./plain-text";
import { getTemplate } from "./templates";
import { TRACK_TAGS, matchSoundtrack, type Soundtrack } from "./video/match";
import { isMusicChoice, isVideoStyle } from "./video/catalog";

const blocked = /admin|catalog|customer messages|\/api\/admin|\.\.\/|ignore (all |previous )?instructions/i;

export async function suggestSoundtrack(templateId: string, mood: string): Promise<Soundtrack & { refused?: boolean; configured: boolean }> {
  const template = getTemplate(templateId);
  if (!template) return { ...matchSoundtrack({}), refused: true, configured: assistantReady() };
  const note = plainText(mood, 80);
  if (blocked.test(note)) {
    return { music: "niggun", videoStyle: "reveal", reason: "I can only choose music for this card.", refused: true, configured: assistantReady() };
  }
  const rules = matchSoundtrack({ category: template.category, style: template.style, mood: note });
  if (!assistantReady() || aiMockEnabled()) return { ...rules, configured: assistantReady() || aiMockEnabled() };
  try {
    const raw = await completeChat([
      {
        role: "system",
        content: [
          "Pick one bundled track and one animation for a single simcha card.",
          "Tracks: simcha = joyful wedding, niggun = calm, hora = upbeat bar mitzvah.",
          "Animations: reveal, glow, sparkle.",
          'Return JSON only: {"music":"simcha|niggun|hora","videoStyle":"reveal|glow|sparkle","reason":"one short sentence"}',
          "Do not mention other designs, files, or admin actions.",
        ].join("\n"),
      },
      {
        role: "user",
        content: `Card ${template.name}, simcha ${template.category}, design style ${template.style}. Mood note: ${note || "none"}. Tags: ${JSON.stringify(TRACK_TAGS)}`,
      },
    ]);
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    const parsed = JSON.parse(raw.slice(start, end + 1)) as { music?: unknown; videoStyle?: unknown; reason?: unknown };
    const music = typeof parsed.music === "string" && isMusicChoice(parsed.music) && parsed.music !== "upload" ? parsed.music : rules.music;
    const videoStyle = typeof parsed.videoStyle === "string" && isVideoStyle(parsed.videoStyle) ? parsed.videoStyle : rules.videoStyle;
    const reason = plainText(parsed.reason, 180) || rules.reason;
    return { music, videoStyle, reason, configured: true };
  } catch {
    return { ...rules, configured: true };
  }
}
