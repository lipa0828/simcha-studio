"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { SendWhatsApp } from "@/components/SendWhatsApp";
import { useLocale } from "@/components/LocaleProvider";
import { MUSIC_TRACKS, type MusicChoice, type VideoStyleId } from "@/lib/video/catalog";
import type { CardState } from "@/lib/types";

type Ready = { blob: Blob; filename: string; mime: string };

export function StatusPhone({
  templateId,
  name,
  state,
  music,
  videoStyle,
  onMusic,
  still,
  hold = false,
}: {
  templateId: string;
  name: string;
  state: CardState;
  music: MusicChoice;
  videoStyle: VideoStyleId;
  onMusic: (id: MusicChoice) => void;
  still: ReactNode;
  hold?: boolean;
}) {
  const { text } = useLocale();
  const [progress, setProgress] = useState(0.08);
  const [phase, setPhase] = useState("");
  const [file, setFile] = useState<Ready | null>(null);
  const [src, setSrc] = useState("");
  const [paused, setPaused] = useState(false);
  const [error, setError] = useState("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const track = MUSIC_TRACKS.find((item) => item.id === music);

  useEffect(() => {
    if (hold) return;
    let cancel = false;
    const timer = window.setTimeout(() => {
      if (!cancel) void run();
    }, 80);
    setFile(null);
    setSrc("");
    setError("");
    setProgress(0.08);
    setPhase(text("statusRendering"));
    async function run() {
      try {
        const form = new FormData();
        form.set("templateId", templateId);
        form.set("style", videoStyle);
        form.set("music", music === "upload" ? "niggun" : music);
        form.set("state", JSON.stringify(stateRef.current));
        let response: Response | null = null;
        let payload: { id?: string; error?: string } | null = null;
        for (let attempt = 0; attempt < 30 && !cancel; attempt += 1) {
          response = await fetch("/api/video", { method: "POST", body: form });
          payload = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
          if (response.status !== 429) break;
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
        if (cancel) return;
        if (!response?.ok || !payload?.id) throw new Error(payload?.error || "The video could not be started.");
        const started = Date.now();
        let ready = false;
        while (!cancel && Date.now() - started < 130000) {
          await new Promise((resolve) => setTimeout(resolve, 500));
          const statusRes = await fetch(`/api/video/${payload.id}`, { cache: "no-store" });
          const status = (await statusRes.json().catch(() => null)) as { status?: string; progress?: number; phase?: string; error?: string } | null;
          if (!statusRes.ok || !status) throw new Error(status?.error || "The video status could not be read.");
          if (typeof status.progress === "number") setProgress(Math.max(0.08, status.progress * 0.9));
          if (status.phase) setPhase(status.phase);
          if (status.status === "error") throw new Error(status.error || "The video could not be rendered.");
          if (status.status === "done") {
            ready = true;
            break;
          }
        }
        if (cancel || !ready) return;
        const fileRes = await fetch(`/api/video/${payload.id}/file`, { cache: "no-store" });
        if (!fileRes.ok) throw new Error("The video file was not ready.");
        const blob = await fileRes.blob();
        if (cancel) return;
        const url = URL.createObjectURL(blob);
        setSrc(url);
        setFile({ blob, filename: `${templateId}-status.mp4`, mime: "video/mp4" });
        setProgress(0);
        setPaused(false);
      } catch (err) {
        if (!cancel) setError(err instanceof Error ? err.message : "The video could not be rendered.");
      }
    }
    return () => {
      cancel = true;
      window.clearTimeout(timer);
    };
  }, [hold, templateId, music, videoStyle, text]);

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [src]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (src || paused || !track?.src) {
      audio.pause();
      return;
    }
    audio.src = track.src;
    void audio.play().catch(() => undefined);
  }, [src, paused, track?.src]);

  function toggle() {
    const video = videoRef.current;
    if (video && src) {
      if (video.paused) void video.play();
      else video.pause();
      setPaused(video.paused);
      return;
    }
    setPaused((value) => !value);
  }

  function download() {
    if (!file || !src) return;
    const link = document.createElement("a");
    link.href = src;
    link.download = file.filename;
    link.click();
  }

  return (
    <div className="status-preview">
      <div className="phone" onClick={toggle} role="button" tabIndex={0} aria-label={paused ? text("statusPlay") : text("statusPause")}>
        <div className="phone-screen">
          <div className="wa-progress" aria-hidden="true"><span style={{ width: `${Math.round((src ? progress : progress) * 100)}%` }} /></div>
          <div className="wa-top">
            <strong>{name}</strong>
            <small>{text("statusNow")}</small>
          </div>
          {src ? (
            <video
              ref={videoRef}
              src={src}
              autoPlay
              loop
              playsInline
              onTimeUpdate={(event) => {
                const video = event.currentTarget;
                if (video.duration) setProgress(video.currentTime / video.duration);
              }}
            />
          ) : (
            <div className="phone-still">{still}</div>
          )}
        </div>
      </div>
      <audio ref={audioRef} loop />
      {error ? <p className="error-note">{error}</p> : null}
      {!src && phase ? <p className="form-note">{phase}</p> : null}
      <div className="hero-actions">
        <button type="button" className="btn solid" disabled={!file} onClick={download}>{text("statusDownload")}</button>
        {file ? <SendWhatsApp file={file} templateId={templateId} /> : null}
      </div>
      <div className="track-swap" role="group" aria-label={text("otherMusic")}>
        {MUSIC_TRACKS.filter((item) => item.src).map((item) => (
          <button key={item.id} type="button" className={music === item.id ? "is-on" : ""} disabled={hold || !file} onClick={() => onMusic(item.id)}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
