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
          <h2>A moving card for the family chat</h2>
          <p>
            These studies are original stills from the studio, gently in motion. A downloadable video invitation — your wording, your design, a short loop — can be requested and we will follow up.
          </p>
          <p>
            <Link className="btn solid" href="/contact?topic=video">Request a video</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
