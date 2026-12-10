"use client";

import { useEffect, useRef, useState } from "react";
import { MUSIC_TRACKS, VIDEO_STYLES, styleBlurb, type MusicChoice, type VideoStyleId } from "@/lib/video/catalog";

type Props = {
  styleId: VideoStyleId;
  onStyle: (id: VideoStyleId) => void;
  music: MusicChoice;
  onMusic: (id: MusicChoice) => void;
  file: File | null;
  onFile: (file: File | null) => void;
  reason?: string;
};

export function StatusVideoPanel({ styleId, onStyle, music, onMusic, file, onFile, reason }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const uploadUrl = useRef<string | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current);
    };
  }, []);

  function play(src: string, id: string) {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.onended = () => setPlaying(null);
      audioRef.current = audio;
    }
    const audio = audioRef.current;
    if (playing === id && !audio.paused) {
      audio.pause();
      setPlaying(null);
      return;
    }
    audio.pause();
    audio.src = src;
    void audio.play().then(() => setPlaying(id)).catch(() => setPlaying(null));
  }

  function previewUpload() {
    if (!file) return;
    if (uploadUrl.current) URL.revokeObjectURL(uploadUrl.current);
    uploadUrl.current = URL.createObjectURL(file);
    play(uploadUrl.current, "upload");
  }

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

      <span className="form-note">Music</span>
      <div className="music-list" role="radiogroup" aria-label="Music">
        {MUSIC_TRACKS.map((track) => (
          <div key={track.id} className="music-line">
            <label className={music === track.id ? "chip is-on" : "chip"}>
              <input type="radio" name="video-music" value={track.id} checked={music === track.id} onChange={() => onMusic(track.id)} />
              <span>{track.label}</span>
              <small>{track.hint}</small>
            </label>
            {track.src ? (
              <button type="button" className="preview-btn" onClick={() => play(track.src as string, track.id)} aria-pressed={playing === track.id}>
                {playing === track.id ? "Stop" : "Preview"}
              </button>
            ) : null}
          </div>
        ))}
        <div className="music-line">
          <label className={music === "upload" ? "chip is-on" : "chip"}>
            <input type="radio" name="video-music" value="upload" checked={music === "upload"} onChange={() => onMusic("upload")} />
            <span>Your audio</span>
            <small>Upload a file</small>
          </label>
          {file ? (
            <button type="button" className="preview-btn" onClick={previewUpload} aria-pressed={playing === "upload"}>
              {playing === "upload" ? "Stop" : "Preview"}
            </button>
          ) : null}
        </div>
      </div>
      {music === "upload" ? (
        <label>
          <span>Audio file · mp3, m4a, wav, or ogg, under 8 MB</span>
          <input
            type="file"
            accept="audio/*,.mp3,.m4a,.aac,.wav,.ogg,.webm,.flac"
            onChange={(event) => onFile(event.target.files?.[0] || null)}
          />
        </label>
      ) : null}
      {reason ? <p className="form-note">{reason} You can still pick another track or animation.</p> : null}
      <p className="form-note">A vertical video of this card, about 15 seconds, with the Hebrew just as it is here. Tracks in the list are original pieces made for the studio.</p>
    </fieldset>
  );
}
