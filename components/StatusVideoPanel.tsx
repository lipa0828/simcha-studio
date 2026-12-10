"use client";

import { VIDEO_STYLES, styleBlurb, type VideoStyleId } from "@/lib/video/catalog";

type Props = {
  styleId: VideoStyleId;
  onStyle: (id: VideoStyleId) => void;
  reason?: string;
};

export function StatusVideoPanel({ styleId, onStyle, reason }: Props) {
  return (
    <fieldset className="video-panel">
      <legend>Video for WhatsApp status</legend>
      <span className="form-note">Animation</span>
      <div className="choice-row" role="radiogroup" aria-label="Animation">
        {VIDEO_STYLES.map((style) => (
          <label key={style.id} className={styleId === style.id ? "chip is-on" : "chip"}>
            <input type="radio" name="video-style" value={style.id} checked={styleId === style.id} onChange={() => onStyle(style.id)} />
            {style.label}
          </label>
        ))}
      </div>
      <p className="form-note">{styleBlurb(styleId)}</p>
      <p className="form-note">Music is chosen for this simcha. After the video is ready you can try another original track.</p>
      {reason ? <p className="form-note">{reason}</p> : null}
    </fieldset>
  );
}
