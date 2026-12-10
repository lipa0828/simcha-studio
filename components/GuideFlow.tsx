"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardView } from "@/components/CardView";
import { SendWhatsApp } from "@/components/SendWhatsApp";
import { useLocale } from "@/components/LocaleProvider";
import { designName } from "@/lib/categories";
import { encodeCardLink } from "@/lib/card-link";
import { StatusPhone } from "@/components/StatusPhone";
import { ChangeAsk } from "@/components/ChangeAsk";
import { testSample } from "@/lib/test-samples";
import type { MusicChoice } from "@/lib/video/catalog";
import { guideMedia, guideNusach, guidePatch, guideValues, pickDesigns, readGuideAnswers, type GuideAnswers, type GuideDensity, type GuideDesign, type GuideLanguage, type GuideStyle } from "@/lib/guide";
import type { CardPatch } from "@/lib/card-patch";
import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";

export function GuideFlow({
  designs,
  choices,
  templates,
  initialDesign,
}: {
  designs: GuideDesign[];
  choices: { slug: string; label: string; hebrew: string }[];
  templates: Template[];
  initialDesign?: string;
}) {
  const { locale, text } = useLocale();
  const router = useRouter();
  const locked = designs.find((design) => design.id === initialDesign);
  const [answers, setAnswers] = useState<GuideAnswers>({ language: "hebrew", style: "chassidish", category: locked?.category });
  const [sentence, setSentence] = useState("");
  const [phase, setPhase] = useState<"form" | "making" | "examples">("form");
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<GuideDesign[]>([]);
  const [chosen, setChosen] = useState<string>("");
  const [file, setFile] = useState<{ blob: Blob; filename: string; mime: string } | null>(null);
  const [notice, setNotice] = useState("");
  const [tweak, setTweak] = useState<CardPatch>({});
  const tweakPast = useState<CardPatch[]>([])[0];
  const [previewMusic, setPreviewMusic] = useState<MusicChoice | null>(null);

  useEffect(() => {
    function run(detail: { action?: string; slug?: string }) {
      if (detail.action === "clear") {
        setAnswers({ language: "hebrew", style: "chassidish" });
        setPhase("form");
        setSentence("");
        setPicked([]);
        return;
      }
      const sample = testSample(detail.slug || "shalom-zachor");
      const next: GuideAnswers = {
        category: sample.slug,
        names: sample.names,
        parents: sample.parents,
        when: sample.when,
        address: sample.address,
        time: sample.time,
        language: sample.language,
        style: "chassidish",
        density: "wording",
      };
      setAnswers(next);
      if (detail.action === "make") {
        const options = pickDesigns(designs, next, 4);
        setPicked(options.length ? options : designs.slice(0, 4));
        setChosen((options[0] || designs[0])?.id || "");
        setPhase("examples");
      } else {
        setPhase("form");
      }
    }
    try {
      const saved = sessionStorage.getItem("simcha-test-action");
      if (saved) run(JSON.parse(saved) as { action?: string; slug?: string });
    } catch {
      // Ignore a damaged test note.
    }
    function onEvent(event: Event) {
      run((event as CustomEvent<{ action?: string; slug?: string }>).detail || {});
    }
    window.addEventListener("simcha-test", onEvent);
    return () => window.removeEventListener("simcha-test", onEvent);
  }, [designs]);

  function set<K extends keyof GuideAnswers>(key: K, value: GuideAnswers[K]) {
    setAnswers((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setNotice("");
    setPhase("making");
    setStep(0);
    const timers = [700, 1400].map((delay, index) => window.setTimeout(() => setStep(index + 1), delay));
    let next = { ...answers };
    const line = sentence.trim();
    if (line) {
      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: line, answers, test: sessionStorage.getItem("simcha-owner-test") === "1" }),
      });
      const payload = (await response.json().catch(() => null)) as { answers?: GuideAnswers; error?: string } | null;
      next = { ...next, ...(payload?.answers || readGuideAnswers(line, answers)) };
      if (!response.ok) setNotice(payload?.error || "");
    }
    const options = pickDesigns(designs, next, 4);
    window.setTimeout(() => {
      timers.forEach((id) => window.clearTimeout(id));
      setAnswers(next);
      setPicked(options);
      setChosen(options[0]?.id || "");
      setPhase("examples");
    }, 2100);
  }

  const selected = templates.find((item) => item.id === chosen) || null;
  function cardState(template: Template) {
    const guided = guidePatch(template.fields, answers);
    return {
      ...sampleState(template),
      values: { ...guideValues(template.fields, answers), ...tweak.values },
      nusach: tweak.nusach || guided.nusach || guideNusach(answers.language, answers.density),
      scale: tweak.scale || 1,
      globalColor: tweak.globalColor === undefined ? null : tweak.globalColor,
      overrides: { ...(guided.overrides || {}), ...(tweak.overrides || {}) },
      frame: tweak.frame,
      extras: tweak.extras,
    };
  }
  const previewState = selected ? cardState(selected) : null;

  async function download(format: "png" | "pdf") {
    if (!selected || !previewState) return;
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: selected.id, format, ...previewState }),
    });
    if (!response.ok) {
      setNotice("Download failed.");
      return;
    }
    const blob = await response.blob();
    const ready = { blob, filename: `${selected.id}.${format}`, mime: format === "pdf" ? "application/pdf" : "image/png" };
    setFile(ready);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = ready.filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  function openEditor() {
    if (!selected) return;
    const media = guideMedia(answers.category || selected.category, answers.style);
    const patch = guidePatch(selected.fields, { ...answers, category: answers.category || selected.category });
    const encoded = encodeCardLink({
      values: guideValues(selected.fields, answers),
      nusach: guideNusach(answers.language, answers.density),
      overrides: patch.overrides,
      videoStyle: media.videoStyle,
      music: media.music,
    });
    router.push(`/editor/${selected.id}?d=${encoded}`);
  }

  if (phase === "making") {
    const labels = [text("stepDesign"), text("stepWords"), text("stepNames")];
    return (
      <section className="making" aria-live="polite">
        <p className="eyebrow">{text("startEyebrow")}</p>
        <h1>{text("making")}</h1>
        <div className="making-card" aria-hidden="true">
          <span className="making-frame" />
          <strong className="making-name">{answers.names || answers.category || ""}</strong>
          <i className="making-spark" />
        </div>
        <ol>
          {labels.map((label, index) => (
            <li key={label} className={index <= step ? "is-on" : ""}>{label}</li>
          ))}
        </ol>
      </section>
    );
  }

  if (phase === "examples") {
    return (
      <section className="examples">
        <div className="confetti" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} style={{ left: `${12 + i * 14}%`, animationDelay: `${i * 80}ms` }} />)}</div>
        <h1>{text("pick")}</h1>
        <div className="example-grid">
          {picked.map((design) => {
            const template = templates.find((item) => item.id === design.id);
            if (!template) return null;
            const state = cardState(template);
            return (
              <button key={design.id} type="button" className={chosen === design.id ? "example is-on" : "example"} onClick={() => { setChosen(design.id); setFile(null); }}>
                <CardView template={template} state={state} />
                <strong>{designName(template.name, locale)}</strong>
              </button>
            );
          })}
        </div>
        {selected && previewState ? (
          <StatusPhone
            templateId={selected.id}
            name={selected.name}
            state={previewState}
            music={previewMusic || guideMedia(answers.category || selected.category, answers.style).music}
            videoStyle={guideMedia(answers.category || selected.category, answers.style).videoStyle}
            onMusic={setPreviewMusic}
            still={<CardView template={selected} state={previewState} />}
          />
        ) : null}
        {selected ? (
          <ChangeAsk
            templateId={selected.id}
            onPatch={(patch) => {
              tweakPast.push(tweak);
              setTweak((current) => ({
                ...current,
                ...patch,
                values: { ...current.values, ...patch.values },
                overrides: { ...current.overrides, ...patch.overrides },
              }));
            }}
            onUndo={() => {
              const previous = tweakPast.pop();
              if (previous) setTweak(previous);
            }}
          />
        ) : null}
        <div className="hero-actions">
          <button type="button" className="btn solid" onClick={() => void download("png")}>{text("png")}</button>
          <button type="button" className="btn solid" onClick={() => void download("pdf")}>{text("pdf")}</button>
          <button type="button" className="btn ghost" onClick={openEditor}>{text("video")}</button>
          <button type="button" className="btn ghost" onClick={() => setPhase("form")}>{text("close")}</button>
        </div>
        {file && selected ? <SendWhatsApp file={file} templateId={selected.id} /> : null}
        {notice ? <p className="form-note">{notice}</p> : null}
      </section>
    );
  }

  return (
    <form className="start-form" onSubmit={submit}>
      <p className="eyebrow">{text("startEyebrow")}</p>
      <h1>{text("startTitle")}</h1>
      <p className="lede">{text("startLede")}</p>
      <div className="start-grid">
        <label>
          <span>{text("simcha")}</span>
          <select value={answers.category || ""} onChange={(event) => set("category", event.target.value)} required>
            <option value="" />
            {choices.map((choice) => (
              <option key={choice.slug} value={choice.slug}>{choice.label}</option>
            ))}
          </select>
        </label>
        <label>
          <span>{text("names")}</span>
          <input dir="auto" value={answers.names || ""} placeholder={text("namesPh")} onChange={(event) => set("names", event.target.value)} />
        </label>
        <label>
          <span>{text("parents")}</span>
          <input dir="auto" value={answers.parents || ""} placeholder={text("parentsPh")} onChange={(event) => set("parents", event.target.value)} />
        </label>
        <label>
          <span>{text("when")}</span>
          <input dir="auto" value={answers.when || ""} placeholder={text("whenPh")} onChange={(event) => set("when", event.target.value)} />
        </label>
        <label className="span-2">
          <span>{text("address")}</span>
          <input dir="auto" value={answers.address || ""} placeholder={text("addressPh")} onChange={(event) => set("address", event.target.value)} />
        </label>
        <label>
          <span>{text("time")}</span>
          <input dir="auto" value={answers.time || ""} placeholder={text("timePh")} onChange={(event) => set("time", event.target.value)} />
        </label>
        <label>
          <span>{text("cardLanguage")}</span>
          <select value={answers.language || "hebrew"} onChange={(event) => set("language", event.target.value as GuideLanguage)}>
            <option value="hebrew">{text("hebrew")}</option>
            <option value="yiddish">{text("yiddish")}</option>
            <option value="english">{text("english")}</option>
          </select>
        </label>
        <div className="span-2">
          <span className="form-note">{text("densityQ")}</span>
          <div className="density-choices" role="radiogroup" aria-label={text("densityQ")}>
            {(["pictures", "wording"] as GuideDensity[]).map((id) => (
              <button key={id} type="button" className={answers.density === id ? "density is-on" : "density"} aria-pressed={answers.density === id} onClick={() => set("density", id)}>
                <span className={id === "pictures" ? "density-art is-photo" : "density-art is-text"} aria-hidden="true" />
                <strong>{text(id === "pictures" ? "morePictures" : "moreWording")}</strong>
                <small>{text(id === "pictures" ? "morePicturesHint" : "moreWordingHint")}</small>
              </button>
            ))}
          </div>
        </div>
        <label>
          <span>{text("look")}</span>
          <select value={answers.style || "chassidish"} onChange={(event) => set("style", event.target.value as GuideStyle)}>
            <option value="chassidish">{text("chassidish")}</option>
            <option value="modern">{text("modern")}</option>
          </select>
        </label>
        <label className="span-2">
          <span>{text("sentence")}</span>
          <input dir="auto" value={sentence} placeholder={text("sentencePh")} onChange={(event) => setSentence(event.target.value)} />
        </label>
      </div>
      <button className="btn solid guide-go" type="submit">{text("make")}</button>
    </form>
  );
}
