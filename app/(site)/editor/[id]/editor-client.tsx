"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { StatusPhone } from "@/components/StatusPhone";
import { ChangeAsk } from "@/components/ChangeAsk";
import { DetailsPane } from "@/components/DetailsPane";
import { CardExtras } from "@/components/CardExtras";
import { CardView } from "@/components/CardView";
import { ShulStage, type WallScene } from "@/components/ShulStage";
import { LookPanel } from "@/components/LookPanel";
import { useLocale } from "@/components/LocaleProvider";
import { SendWhatsApp } from "@/components/SendWhatsApp";
import { StatusVideoPanel } from "@/components/StatusVideoPanel";
import { matchSoundtrack } from "@/lib/video/match";
import type { CardPatch } from "@/lib/card-patch";
import { categoryLabel, designName } from "@/lib/categories";
import { withPaper } from "@/lib/design-build";
import { encodeCardLink, cardLinkFromState } from "@/lib/card-link";
import { LOOK_THEMES, matchInk, stickerImage } from "@/lib/look";
import { COLOR_SWATCHES, fieldMeta, HEBREW_FONTS, NUSACH_OPTIONS } from "@/lib/fields";
import { resolveBlocks } from "@/lib/resolve";
import { sampleValues } from "@/lib/samples";
import type { MusicChoice, VideoStyleId } from "@/lib/video/catalog";
import { testSample } from "@/lib/test-samples";
import type { CardLinkState } from "@/lib/card-link";
import type { BlockOverride, CardExtra, CardImage, CardState, Nusach, Overrides, Template } from "@/lib/types";

export function EditorClient({ template, initial, startNusach = "chassidish" }: { template: Template; initial?: CardLinkState | null; startNusach?: Nusach }) {
  const { locale, text } = useLocale();
  const [values, setValues] = useState<Record<string, string>>(initial?.values || {});
  const [nusach, setNusach] = useState<Nusach>(initial?.nusach || startNusach);
  const [scene, setScene] = useState<WallScene | null>(null);
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const [askLine, setAskLine] = useState("");
  const [askSeed, setAskSeed] = useState("");
  const [askTick, setAskTick] = useState(0);
  const [scale, setScale] = useState(initial?.scale || 1);
  const [globalColor, setGlobalColor] = useState<string | null>(initial?.globalColor ?? null);
  const [overrides, setOverrides] = useState<Overrides>(initial?.overrides || {});
  const [selected, setSelected] = useState("title");
  const [busy, setBusy] = useState<"png" | "pdf" | "video" | null>(null);
  const [error, setError] = useState("");
  const [preset, setPreset] = useState<string | null>(initial?.preset ?? null);
  const [accent, setAccent] = useState<string | null>(initial?.accent ?? null);
  const [tint, setTint] = useState<string | null>(initial?.tint ?? null);
  const [photoTint, setPhotoTint] = useState<{ color: string; strength?: number } | null>(initial?.photoTint ?? null);
  const [font, setFont] = useState<string | null>(initial?.font ?? null);
  const [fontWeight, setFontWeight] = useState<number | null>(initial?.fontWeight ?? null);
  const [desk, setDesk] = useState<"details" | "ask" | "style" | "export">("details");
  const [showAll, setShowAll] = useState(false);
  const [align, setAlign] = useState<"center" | "start" | "end">(initial?.align || "center");
  const [ornament, setOrnament] = useState<"none" | "rule" | "dots" | "leaves">(initial?.ornament || "none");
  const [extras, setExtras] = useState<CardExtra[]>([]);
  const [images, setImages] = useState<CardImage[]>(initial?.images || []);
  const [frame, setFrame] = useState<"none" | "gold" | "double" | undefined>(initial?.frame);
  const [background, setBackground] = useState<string | null>(initial?.background ?? null);
  const [pictureNote, setPictureNote] = useState("");
  const [changeNote, setChangeNote] = useState("");
  const opening = matchSoundtrack({ category: template.category, style: template.style });
  const [videoStyle, setVideoStyle] = useState<VideoStyleId>(initial?.videoStyle || opening.videoStyle);
  const [music, setMusic] = useState<MusicChoice>(initial?.music || opening.music);
  const [musicReason, setMusicReason] = useState(opening.reason);
  const [readyFile, setReadyFile] = useState<{ blob: Blob; filename: string; mime: string } | null>(null);
  const musicPinned = useRef(Boolean(initial?.music || initial?.videoStyle));
  const [soundtrackReady, setSoundtrackReady] = useState(Boolean(initial?.music));
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoPhase, setVideoPhase] = useState("");
  const cancelRef = useRef(false);
  type Snap = { values: Record<string, string>; nusach: Nusach; scale: number; globalColor: string | null; overrides: Overrides; preset: string | null; extras: CardExtra[]; images: CardImage[]; frame?: "none" | "gold" | "double"; background: string | null; accent: string | null; tint: string | null; photoTint: { color: string; strength?: number } | null; font: string | null; fontWeight: number | null; align: "center" | "start" | "end"; ornament: "none" | "rule" | "dots" | "leaves" };
  const past = useRef<Snap[]>([]);
  const future = useRef<Snap[]>([]);
  const live = useRef<Snap>({ values: {}, nusach: "chassidish", scale: 1, globalColor: null, overrides: {}, preset: null, extras: [], images: [], background: null, accent: null, tint: null, photoTint: null, font: null, fontWeight: null, align: "center", ornament: "none" });
  const coalesce = useRef<{ key: string; at: number } | null>(null);
  const [steps, setSteps] = useState({ undo: 0, redo: 0 });
  live.current = { values, nusach, scale, globalColor, overrides, preset, extras, images, frame, background, accent, tint, photoTint, font, fontWeight, align, ornament };

  function note(key?: string) {
    const now = Date.now();
    if (key && coalesce.current?.key === key && now - coalesce.current.at < 700) {
      coalesce.current.at = now;
      return;
    }
    past.current.push(structuredClone(live.current));
    if (past.current.length > 80) past.current.shift();
    future.current = [];
    coalesce.current = key ? { key, at: now } : null;
    setSteps({ undo: past.current.length, redo: 0 });
  }

  function applySnap(snap: Snap) {
    live.current = snap;
    setValues(snap.values);
    setNusach(snap.nusach);
    setScale(snap.scale);
    setGlobalColor(snap.globalColor);
    setOverrides(snap.overrides);
    setPreset(snap.preset);
    setExtras(snap.extras || []);
    setImages(snap.images || []);
    setFrame(snap.frame);
    setBackground(snap.background);
    setAccent(snap.accent);
    setTint(snap.tint);
    setPhotoTint(snap.photoTint);
    setFont(snap.font);
    setFontWeight(snap.fontWeight);
    setAlign(snap.align);
    setOrnament(snap.ornament);
  }

  function undoCard() {
    const previous = past.current.pop();
    if (!previous) return;
    future.current.push(structuredClone(live.current));
    coalesce.current = null;
    applySnap(previous);
    setSteps({ undo: past.current.length, redo: future.current.length });
  }

  function redoCard() {
    const next = future.current.pop();
    if (!next) return;
    past.current.push(structuredClone(live.current));
    coalesce.current = null;
    applySnap(next);
    setSteps({ undo: past.current.length, redo: future.current.length });
  }

  useEffect(() => {
    document.body.dataset.studio = "editor";
    return () => {
      delete document.body.dataset.studio;
    };
  }, []);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("simcha-guide");
      if (!raw) return;
      sessionStorage.removeItem("simcha-guide");
      const saved = JSON.parse(raw) as { templateId?: string; values?: Record<string, string>; nusach?: Nusach; videoStyle?: VideoStyleId; music?: MusicChoice };
      if (saved.templateId !== template.id) return;
      note();
      if (saved.values) setValues(saved.values);
      if (saved.nusach) setNusach(saved.nusach);
      if (saved.videoStyle) setVideoStyle(saved.videoStyle);
      if (saved.music && saved.music !== "upload") setMusic(saved.music);
      musicPinned.current = true;
    } catch {
      // A bad saved draft should not block the editor.
    }
  }, [template.id]);

  useEffect(() => {
    let cancel = false;
    if (musicPinned.current) setSoundtrackReady(true);
    void fetch("/api/soundtrack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: template.id, mood: template.style }),
    })
      .then((response) => response.json())
      .then((payload: { music?: MusicChoice; videoStyle?: VideoStyleId; reason?: string }) => {
        if (cancel || musicPinned.current || !payload?.music || !payload.videoStyle) return;
        setMusic(payload.music);
        setVideoStyle(payload.videoStyle);
        if (payload.reason) setMusicReason(payload.reason);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancel) setSoundtrackReady(true);
      });
    return () => {
      cancel = true;
    };
  }, [template.id, template.style]);

  useEffect(() => {
    function onPatch(event: Event) {
      const patch = (event as CustomEvent<CardPatch>).detail;
      if (!patch) return;
      note();
      if (patch.values) setValues((current) => ({ ...current, ...patch.values }));
      if (patch.nusach) setNusach(patch.nusach);
      if (typeof patch.scale === "number") setScale(patch.scale);
      if (patch.globalColor !== undefined) setGlobalColor(patch.globalColor);
      if (patch.preset) setPreset(patch.preset);
      if (patch.frame) setFrame(patch.frame);
      if (patch.accent !== undefined) setAccent(patch.accent);
      if (patch.tint !== undefined) setTint(patch.tint);
      if (patch.photoTint !== undefined) setPhotoTint(patch.photoTint);
      if (patch.font !== undefined) setFont(patch.font);
      if (patch.fontWeight === 300 || patch.fontWeight === 400 || patch.fontWeight === 700) setFontWeight(patch.fontWeight);
      if (patch.align) setAlign(patch.align);
      if (patch.ornament) setOrnament(patch.ornament);
      if (patch.images) setImages((current) => [...current, ...(patch.images || [])].slice(0, 4));
      if (patch.background !== undefined) setBackground(patch.background);
      if (patch.extras) setExtras((current) => [...current, ...(patch.extras || [])].slice(0, 8));
      if (patch.overrides) {
        setOverrides((current) => {
          const next = { ...current };
          for (const [id, value] of Object.entries(patch.overrides || {})) next[id] = { ...next[id], ...value };
          return next;
        });
      }
    }
    window.addEventListener("simcha-card-patch", onPatch);
    return () => window.removeEventListener("simcha-card-patch", onPatch);
  }, []);

  useEffect(() => {
    function apply() {
      try {
        const raw = sessionStorage.getItem("simcha-test-action");
        if (!raw) return;
        const detail = JSON.parse(raw) as { action?: string; slug?: string };
        if (detail.action === "clear") {
          setValues({});
          return;
        }
        if (detail.action !== "fill") return;
        const sample = testSample(detail.slug || "");
        if (sample.templateId !== template.id) return;
        const next: Record<string, string> = {};
        for (const key of template.fields) if (sample.values[key]) next[key] = sample.values[key];
        setValues(next);
      } catch {
        // A bad test payload should not block the editor.
      }
    }
    apply();
    function openPhoto() {
      document.getElementById("card-photo-input")?.click();
      document.getElementById("card-still-life")?.focus();
    }
    window.addEventListener("simcha-test", apply);
    window.addEventListener("simcha-add-picture", openPhoto);
    return () => {
      window.removeEventListener("simcha-test", apply);
      window.removeEventListener("simcha-add-picture", openPhoto);
    };
  }, [template.id, template.fields]);

  useEffect(() => {
    cancelRef.current = false;
    function onKey(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redoCard();
        else undoCard();
      } else if (key === "y") {
        event.preventDefault();
        redoCard();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => {
      cancelRef.current = true;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const state: CardState = useMemo(
    () => ({ values, nusach, scale, globalColor, overrides, extras, images, frame, background, preset, accent, tint, photoTint, font, fontWeight, align, ornament }),
    [values, nusach, scale, globalColor, overrides, extras, images, frame, background, preset, accent, tint, photoTint, font, fontWeight, align, ornament],
  );
  const shown = useMemo(() => withPaper(template, preset), [template, preset]);
  const blocks = resolveBlocks(shown, state);
  const selectedBlock = template.blocks.find((block) => block.id === selected) || template.blocks[0];
  const resolved = blocks.find((block) => block.id === selectedBlock?.id);
  const override: BlockOverride = overrides[selectedBlock?.id || ""] || {};

  function patchOverride(partial: BlockOverride | null, key?: string) {
    const id = selectedBlock?.id;
    if (!id) return;
    note(key || `line:${id}`);
    setOverrides((current) => {
      if (partial == null) {
        const next = { ...current };
        delete next[id];
        return next;
      }
      return { ...current, [id]: { ...current[id], ...partial } };
    });
  }

  function changeNusach(next: Nusach) {
    note("nusach");
    setNusach(next);
    setOverrides((current) => {
      const cleared: Overrides = {};
      for (const [id, value] of Object.entries(current)) {
        const rest = { ...value };
        delete rest.text;
        if (Object.keys(rest).length) cleared[id] = rest;
      }
      return cleared;
    });
  }

  async function download(format: "png" | "pdf") {
    setBusy(format);
    setError("");
    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: template.id, format, ...state, preset }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error || "Download failed.");
      }
      const blob = await response.blob();
      const filename = `${template.id}.${format}`;
      setReadyFile({ blob, filename, mime: format === "pdf" ? "application/pdf" : "image/png" });
      if (initial?.conversationId) {
        void fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: initial.conversationId, outcome: format === "pdf" ? "downloaded-pdf" : "downloaded-png" }),
        });
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setBusy(null);
    }
  }

  async function downloadVideo(nextMusic?: MusicChoice) {
    const track = nextMusic || music;
    if (nextMusic) setMusic(nextMusic);
    setBusy("video");
    setError("");
    setVideoProgress(0.02);
    setVideoPhase("Opening the card…");
    try {
      const form = new FormData();
      form.set("templateId", template.id);
      form.set("style", videoStyle);
      form.set("music", track);
      form.set("state", JSON.stringify(state));
      const response = await fetch("/api/video", { method: "POST", body: form });
      const payload = (await response.json().catch(() => null)) as { id?: string; error?: string } | null;
      if (!response.ok || !payload?.id) throw new Error(payload?.error || "The video could not be started.");
      const started = Date.now();
      let ready = false;
      while (Date.now() - started < 130000) {
        if (cancelRef.current) return;
        await new Promise((resolve) => setTimeout(resolve, 450));
        const statusRes = await fetch(`/api/video/${payload.id}`, { cache: "no-store" });
        const status = (await statusRes.json().catch(() => null)) as { status?: string; progress?: number; phase?: string; error?: string } | null;
        if (!statusRes.ok || !status) throw new Error(status?.error || "The video status could not be read.");
        if (typeof status.progress === "number") setVideoProgress(status.progress);
        if (status.phase) setVideoPhase(status.phase);
        if (status.status === "error") throw new Error(status.error || "The video could not be rendered.");
        if (status.status === "done") {
          ready = true;
          break;
        }
      }
      if (!ready) throw new Error("The video took too long. Try again.");
      const fileRes = await fetch(`/api/video/${payload.id}/file`, { cache: "no-store" });
      if (!fileRes.ok) throw new Error("The video file was not ready.");
      const blob = await fileRes.blob();
      const filename = `${template.id}-status.mp4`;
      setReadyFile({ blob, filename, mime: "video/mp4" });
      if (initial?.conversationId) {
        void fetch("/api/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: initial.conversationId, outcome: "downloaded-video" }),
        });
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setVideoProgress(1);
      setVideoPhase("Ready");
    } catch (err) {
      setVideoProgress(0);
      setVideoPhase("");
      setError(err instanceof Error ? err.message : "The video could not be rendered.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="editor-shell">
      <div className="editor-toolbar calm-bar">
        <Link href={`/c/${template.category}`}>{text("goBack")}</Link>
      </div>
      {error ? <p className="error-note">{error}</p> : null}

      <div className="editor-grid">
        <aside className="ask-column">
          <ChangeAsk
            templateId={template.id}
            state={state}
            target={spot ? { x: spot.x, y: spot.y, label: "Selected spot on card" } : selected ? { label: `Editing: ${blocks.find((block) => block.id === selected)?.label || selected}` } : null}
            seed={askSeed}
            seedTick={askTick}
            onUndo={undoCard}
            onPatch={(patch) => {
              note();
              if (patch.values) setValues((current) => ({ ...current, ...patch.values }));
              if (patch.nusach) setNusach(patch.nusach);
              if (typeof patch.scale === "number") setScale(patch.scale);
              if (patch.globalColor !== undefined) setGlobalColor(patch.globalColor);
              if (patch.preset) setPreset(patch.preset);
              if (patch.frame) setFrame(patch.frame);
              if (patch.accent !== undefined) setAccent(patch.accent);
              if (patch.tint !== undefined) setTint(patch.tint);
              if (patch.photoTint !== undefined) setPhotoTint(patch.photoTint);
              if (patch.font !== undefined) setFont(patch.font);
              if (patch.fontWeight === 300 || patch.fontWeight === 400 || patch.fontWeight === 700) setFontWeight(patch.fontWeight);
              if (patch.align) setAlign(patch.align);
              if (patch.ornament) setOrnament(patch.ornament);
              if (patch.extras) setExtras((current) => [...current, ...(patch.extras || [])].slice(0, 8));
              if (patch.images) setImages((current) => [...current, ...(patch.images || [])].slice(0, 4));
              if (patch.background !== undefined) setBackground(patch.background);
              if (patch.removeLines) {
                setOverrides((current) => {
                  const next = { ...current };
                  for (const id of patch.removeLines || []) next[id] = { ...next[id], hidden: true };
                  return next;
                });
              }
              if (patch.overrides) {
                setOverrides((current) => {
                  const next = { ...current };
                  for (const [id, value] of Object.entries(patch.overrides || {})) next[id] = { ...next[id], ...value };
                  return next;
                });
              }
              setChangeNote("Updated this card.");
            }}
          />
        </aside>
        <div className="preview-column">
          <div className="preview-tools">
            <button type="button" className={scene ? "is-on" : ""} onClick={() => setScene(scene ? null : "wall")}>{text("seeWall")}</button>
            {scene ? (
              <div className="scene-switch">
                {([
                  ["wall", "sceneWall"],
                  ["table", "sceneTable"],
                  ["flat", "sceneFlat"],
                ] as const).map(([id, key]) => (
                  <button key={id} type="button" className={scene === id ? "is-on" : ""} onClick={() => setScene(id)}>{text(key)}</button>
                ))}
              </div>
            ) : null}
          </div>
          {scene ? <ShulStage scene={scene} template={shown} state={state} /> : <div className="preview-frame">
            <CardView
              template={shown}
              state={state}
              interactive
              selectedId={selected}
              spot={spot}
              onSelect={(id) => { setSelected(id); setSpot(null); }}
              onSpot={(x, y) => { setSpot({ x, y }); setSelected(""); }}
              onImageGesture={() => note("image")}
              onImageChange={(id, next) => setImages((current) => current.map((image) => (image.id === id ? { ...image, ...next } : image)))}
            />
          </div>}
          <p className="hint">{text("livePreview")}</p>
          {selected || spot ? (
            <form className="target-chip" onSubmit={(event) => {
              event.preventDefault();
              const line = askLine.trim();
              if (!line) return;
              setAskSeed(line);
              setAskTick((tick) => tick + 1);
              setAskLine("");
            }}>
              <span>{spot ? "Selected spot on card" : `Editing: ${blocks.find((block) => block.id === selected)?.label || selected}`}</span>
              <button type="button" aria-label="Clear" onClick={() => { setSelected(""); setSpot(null); }}>×</button>
              <input value={askLine} placeholder="Ask AI to change this part…" onChange={(event) => setAskLine(event.target.value)} />
              <button className="chip-send" type="submit">{text("askSend")}</button>
            </form>
          ) : null}
        </div>
        <div className="editor-stack">
        <div className="editor-form">
          <div className="desk-tabs" role="tablist">
            {([
              ["details", "tab_details"],
              ["style", "tab_stylefonts"],
              ["export", "tab_export"],
            ] as const).map(([id, key]) => (
              <button key={id} type="button" role="tab" aria-selected={desk === id} className={desk === id ? "is-on" : ""} onClick={() => setDesk(id)}>
                {text(key)}
              </button>
            ))}
          </div>
          <div className="inline-actions">
            <button type="button" disabled={steps.undo === 0} onClick={undoCard}>{text("undo")}</button>
            <button type="button" disabled={steps.redo === 0} onClick={redoCard}>{text("redo")}</button>
            <button type="button" onClick={() => {
              const link = `${window.location.origin}/editor/${template.id}?d=${encodeCardLink(cardLinkFromState(state))}`;
              void navigator.clipboard.writeText(link);
              setChangeNote(text("linkCopied"));
            }}>{text("copyLink")}</button>
          </div>
          {desk === "style" ? (["fonts", "colors", "style", "extras"] as const).map((part) => (
          <LookPanel
            key={part}
            part={part}
            textColor={globalColor}
            accent={accent}
            tint={tint}
            paper={preset}
            font={font}
            fontWeight={fontWeight}
            scale={scale}
            frame={frame}
            ornament={ornament}
            align={align}
            images={images}
            onTheme={(id) => {
              const theme = LOOK_THEMES.find((item) => item.id === id);
              if (!theme) return;
              note();
              setGlobalColor(theme.text);
              setAccent(theme.accent);
              setPreset(theme.paper);
              setFrame(theme.frame);
            }}
            onText={(color) => { note(); setGlobalColor(color); }}
            onAccent={(color) => { note(); setAccent(color); }}
            onTint={(color) => { note(); setTint(color); }}
            onPaper={(id) => { note(); setPreset(id); }}
            onFont={(family, weight) => { note(); setFont(family); setFontWeight(weight); }}
            onMatch={() => { note(); setGlobalColor(matchInk(preset, template.art)); }}
            onScale={(next) => { note("scale"); setScale(next); }}
            onFrame={(next) => { note(); setFrame(next); }}
            onOrnament={(next) => { note(); setOrnament(next); }}
            onAlign={(next) => { note(); setAlign(next); }}
            onSticker={(id) => {
              const image = stickerImage(id);
              if (!image) return;
              note();
              setImages((current) => [...current.filter((item) => item.id !== id), image].slice(0, 4));
            }}
            onUpload={() => document.getElementById("card-photo-input")?.click()}
            onRemove={(id) => { note(); setImages((current) => current.filter((item) => item.id !== id)); }}
          />
          )) : null}
          <div hidden={desk !== "details"}>
          <DetailsPane
            template={template}
            values={values}
            nusach={nusach}
            overrides={overrides}
            showAll={showAll}
            onShowAll={setShowAll}
            onValue={(key, value) => { note(key); setValues((current) => ({ ...current, [key]: value })); }}
            onLine={(id, value) => { note(`line:${id}`); setOverrides((current) => ({ ...current, [id]: { ...current[id], text: value, hidden: false } })); }}
            onHide={(id) => { note(); setOverrides((current) => ({ ...current, [id]: { ...current[id], hidden: !current[id]?.hidden } })); }}
          />
          <button className="btn solid download-cta" type="button" disabled={busy !== null} onClick={() => download("png")}>
            {busy === "png" ? "…" : text("downloadCta")}
          </button>
          {showAll ? <>
          <label>
            <span>Nusach of the wording</span>
            <select value={nusach} onChange={(event) => changeNusach(event.target.value as Nusach)}>
              {NUSACH_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
          <p className="form-note">Chassidish keeps the fuller invitation. Ashkenaz is plainer. Short keeps the title, the time, and the place. You can rewrite any line, including in Yiddish.</p>

          <StatusVideoPanel
            styleId={videoStyle}
            onStyle={(id) => {
              musicPinned.current = true;
              setVideoStyle(id);
            }}
            reason={musicReason}
          />

          <div className="field-grid">
            {template.fields.map((key) => {
              const meta = fieldMeta(key);
              return (
                <label key={key} className={key === "address" || key === "free1" || key === "free2" ? "span-2" : undefined}>
                  <span>{meta.label}{meta.hebrew ? ` · ${meta.hebrew}` : ""}</span>
                  <input
                    dir={meta.dir}
                    value={values[key] || ""}
                    placeholder={meta.placeholder}
                    onChange={(event) => {
                      note(`field:${key}`);
                      setValues((current) => ({ ...current, [key]: event.target.value }));
                    }}
                  />
                </label>
              );
            })}
          </div>
          <div className="inline-actions">
            <button
              type="button"
              onClick={() => {
                note();
                setValues(sampleValues(template));
                setOverrides((current) => {
                  const next: Overrides = {};
                  for (const [id, value] of Object.entries(current)) {
                    const rest = { ...value };
                    delete rest.text;
                    if (Object.keys(rest).length) next[id] = rest;
                  }
                  return next;
                });
              }}
            >
              Load sample
            </button>
            <button type="button" onClick={() => { note(); setValues({}); }}>Clear details</button>
          </div>

          <label>
            <span className="range-row"><b>Overall text size</b><b>{Math.round(scale * 100)}%</b></span>
            <input type="range" min={0.75} max={1.45} step={0.01} value={scale} onChange={(event) => { note("scale"); setScale(Number(event.target.value)); }} />
          </label>
          <div>
            <span className="form-note">Text color for every line</span>
            <div className="swatches">
              <button type="button" className={globalColor == null ? "chip is-on" : "chip"} onClick={() => { note(); setGlobalColor(null); }}>Design</button>
              {COLOR_SWATCHES.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={globalColor === color ? "swatch is-on" : "swatch"}
                  style={{ background: color }}
                  aria-label={color}
                  onClick={() => { note(); setGlobalColor(color); }}
                />
              ))}
            </div>
          </div>

          {selectedBlock ? (
            <div className="line-tools">
              <strong>This line · {selectedBlock.label}</strong>
              <label>
                <span>Wording</span>
                <textarea
                  dir="rtl"
                  value={override.text ?? resolved?.text ?? ""}
                  onChange={(event) => patchOverride({ text: event.target.value }, `text:${selectedBlock?.id}`)}
                />
              </label>
              <button type="button" onClick={() => patchOverride({ text: undefined }, undefined)}>Use automatic wording</button>
              <label>
                <span>Font</span>
                <select value={override.font || selectedBlock.font} onChange={(event) => patchOverride({ font: event.target.value }, undefined)}>
                  {HEBREW_FONTS.map((font) => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </label>
              <label>
                <span className="range-row"><b>This line&apos;s size</b><b>{(override.size || selectedBlock.size).toFixed(1)}</b></span>
                <input
                  type="range"
                  min={1.6}
                  max={12}
                  step={0.1}
                  value={override.size || selectedBlock.size}
                  onChange={(event) => patchOverride({ size: Number(event.target.value) }, `size:${selectedBlock.id}`)}
                />
              </label>
              <div>
                <span className="form-note">This line&apos;s color</span>
                <div className="swatches">
                  {COLOR_SWATCHES.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={(override.color || globalColor || selectedBlock.color) === color ? "swatch is-on" : "swatch"}
                      style={{ background: color }}
                      aria-label={color}
                      onClick={() => patchOverride({ color }, undefined)}
                    />
                  ))}
                  <input
                    aria-label="Custom color"
                    type="color"
                    value={toHex(override.color || selectedBlock.color)}
                    onChange={(event) => patchOverride({ color: event.target.value }, `color:${selectedBlock.id}`)}
                    style={{ width: 36, padding: 0 }}
                  />
                </div>
              </div>
              <div className="inline-actions">
                <button type="button" onClick={() => patchOverride({ dy: Math.max(-30, (override.dy || 0) - 1.5) }, undefined)}>Move up</button>
                <button type="button" onClick={() => patchOverride({ dy: Math.min(30, (override.dy || 0) + 1.5) }, undefined)}>Move down</button>
              </div>
              <label>
                <span className="range-row"><b>Vertical position</b><b>{(override.dy || 0).toFixed(1)}%</b></span>
                <input
                  type="range"
                  min={-24}
                  max={24}
                  step={0.5}
                  value={override.dy || 0}
                  onChange={(event) => patchOverride({ dy: Number(event.target.value) }, `dy:${selectedBlock.id}`)}
                />
              </label>
            </div>
          ) : null}
          <div className="picture-tools">
            <span className="form-note">Your picture</span>
            <label className="btn ghost">
              Upload a photo or logo
              <input
                id="card-photo-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  setPictureNote("");
                  const form = new FormData();
                  form.set("file", file);
                  const response = await fetch("/api/card-image", { method: "POST", body: form });
                  const payload = (await response.json().catch(() => null)) as { src?: string; id?: string; error?: string } | null;
                  if (!response.ok || !payload?.src || !payload.id) {
                    setPictureNote(payload?.error || "That picture did not upload.");
                    return;
                  }
                  note();
                  setImages((current) => [...current, { id: payload.id as string, src: payload.src as string, x: 50, y: 82, w: 26, h: 18, rotate: 0 }].slice(0, 4));
                }}
              />
            </label>
            <label>
              <span>Or describe a still life</span>
              <input
                id="card-still-life"
                placeholder="Gold flowers and a quiet bottle of wine"
                onKeyDown={async (event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  const prompt = (event.target as HTMLInputElement).value.trim();
                  if (!prompt) return;
                  setPictureNote("");
                  const response = await fetch("/api/card-image", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ prompt }),
                  });
                  const payload = (await response.json().catch(() => null)) as { src?: string; error?: string } | null;
                  if (!response.ok || !payload?.src) {
                    setPictureNote(payload?.error || "No picture was made.");
                    return;
                  }
                  note();
                  setBackground(payload.src);
                  (event.target as HTMLInputElement).value = "";
                }}
              />
            </label>
            {pictureNote ? <p className="form-note">{pictureNote}</p> : null}
            {changeNote ? <p className="form-note">{changeNote} Undo puts the previous card back.</p> : null}
          </div>
          </> : null}
          </div>
          {desk === "export" ? <div>
            <button className="btn ghost" type="button" onClick={() => setScene("wall")}>{text("seeWall")}</button>
            <div className="download-bar">
              <button type="button" disabled={busy !== null} onClick={() => download("png")}>{text("png")}</button>
              <button type="button" disabled={busy !== null} onClick={() => download("pdf")}>{text("pdf")}</button>
            </div>
            {readyFile && readyFile.mime !== "video/mp4" ? <SendWhatsApp file={readyFile} templateId={template.id} /> : null}
            <StatusPhone
              templateId={template.id}
              name={designName(template.name, locale)}
              state={state}
              music={music}
              videoStyle={videoStyle}
              hold={!soundtrackReady}
              onMusic={(id) => {
                musicPinned.current = true;
                setMusic(id);
              }}
            still={<CardView template={shown} state={state} />}
          />
          </div> : null}
        </div>
        <CardExtras template={template} state={state} />
        </div>
      </div>
    </div>
  );
}

function toHex(color: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#1e2430";
}
