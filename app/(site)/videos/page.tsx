import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Videos" };

const clips = [
  { src: "/art/sz-beer.jpg", label: "Shalom zachor, slow" },
  { src: "/art/wedding-chuppah.jpg", label: "Chuppah at dusk" },
  { src: "/art/chanukah-menorah.jpg", label: "Nine flames" },
];

export default function VideosPage() {
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Videos</p>
        <h1>Motion, when a still card is not enough</h1>
      </div>
      <div className="video-grid">
        <div className="motion-stack" style={{ display: "grid", gap: 12 }}>
          {clips.map((clip) => (
            <div key={clip.src} className="motion-card">
              <img src={clip.src} alt="" />
              <span>{clip.label}</span>
            </div>
          ))}
        </div>
        <div className="video-copy">
          <h2>A moving card for WhatsApp status</h2>
          <p>
            Open a design, fill in the names, and download a vertical video of that card. Choose a reveal, a glow, or a sparkle, then a short original track, silence, or your own audio.
          </p>
          <p>
            <Link className="btn solid" href="/editor/sz-midnight">Make a status video</Link>
          </p>
          <p>
            For a longer film, <Link href="/contact?topic=video">send a note</Link> and the studio will follow up.
          </p>
        </div>
      </div>
    </div>
  );
}
