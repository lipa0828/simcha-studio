"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CardView } from "@/components/CardView";
import { encodeCardLink } from "@/lib/card-link";
import { guideMedia, guideNusach, guidePatch, guideValues, pickDesign, type GuideAnswers, type GuideDesign, type GuideLanguage, type GuideStyle } from "@/lib/guide";
import { sampleState } from "@/lib/samples";
import type { Template } from "@/lib/types";

type Step = "simcha" | "names" | "parents" | "when" | "where" | "time" | "language" | "style" | "ready";

const ORDER: Step[] = ["simcha", "names", "parents", "when", "where", "time", "language", "style", "ready"];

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
  const router = useRouter();
  const [step, setStep] = useState<Step>(initialDesign ? "names" : "simcha");
  const [answers, setAnswers] = useState<GuideAnswers>({});
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  const locked = designs.find((design) => design.id === initialDesign);
  const chosen = useMemo(() => pickDesign(designs, answers, locked?.id), [designs, answers, locked?.id]);
  const template = templates.find((item) => item.id === chosen?.id) || null;
  const index = ORDER.indexOf(step);

  function setAnswer(partial: GuideAnswers, next?: Step) {
    setAnswers((current) => ({ ...current, ...partial }));
    if (next) setStep(next);
  }

  function back() {
    const prev = ORDER[Math.max(0, index - 1)];
    if (initialDesign && prev === "simcha") return;
    setStep(prev);
  }

  function openCard() {
    if (!template) return;
    const values = guideValues(template.fields, answers);
    const media = guideMedia(answers.category || template.category, answers.style);
    const patch = guidePatch(template.fields, { ...answers, category: answers.category || template.category });
    const encoded = encodeCardLink({
      values,
      nusach: guideNusach(answers.language),
      overrides: patch.overrides,
      videoStyle: media.videoStyle,
      music: media.music,
    });
    router.push(`/editor/${template.id}?d=${encoded}`);
  }

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    const message = text.trim();
    if (!message) return;
    setNotice("");
    const response = await fetch("/api/guide", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, answers, design: locked?.id }),
    });
    const payload = (await response.json().catch(() => null)) as {
      reply?: string;
      templateId?: string;
      answers?: GuideAnswers;
      error?: string;
      refused?: boolean;
    } | null;
    if (!response.ok || !payload) {
      setNotice(payload?.error || "Use the buttons below. They work without the chat.");
      return;
    }
    if (payload.answers) setAnswers((current) => ({ ...current, ...payload.answers }));
    setNotice(payload.reply || "");
    if (payload.templateId && !payload.refused) setStep("ready");
    setText("");
  }

  return (
    <div className="guide">
      <p className="eyebrow">Do it for me</p>
      <h1>Tell me about the simcha.</h1>
      <p className="lede">Answer in any language. The buttons work even when the chat is off. I only fill this card.</p>
      <form className="guide-chat" onSubmit={ask}>
        <label>
          <span>Or say it in one sentence</span>
          <input value={text} dir="auto" maxLength={400} placeholder="A Chanukah card for the Cohen family, gold, in Hebrew" onChange={(event) => setText(event.target.value)} />
        </label>
        <button className="btn solid" type="submit">Use this</button>
      </form>
      {notice ? <p className="form-note" dir="auto">{notice}</p> : null}
      <p className="guide-progress">Step {Math.min(index + 1, ORDER.length)} of {ORDER.length}</p>

      {step === "simcha" ? (
        <div className="guide-choices">
          {choices.map((choice) => (
            <button key={choice.slug} type="button" className="guide-choice" onClick={() => setAnswer({ category: choice.slug }, "names")}>
              <small>{choice.hebrew}</small>
              <strong>{choice.label}</strong>
            </button>
          ))}
        </div>
      ) : null}

      {step === "names" ? (
        <Question
          label="Who is it for?"
          value={answers.names || ""}
          placeholder="The Cohen family, or Moshe and Sarah"
          onChange={(names) => setAnswers((current) => ({ ...current, names }))}
          onNext={() => setStep("parents")}
          onBack={back}
        />
      ) : null}
      {step === "parents" ? (
        <Question
          label="Parents or grandparents?"
          hint="Skip this if you don't need those lines."
          value={answers.parents || ""}
          placeholder="Chaim and Faiga"
          onChange={(parents) => setAnswers((current) => ({ ...current, parents }))}
          onNext={() => setStep("when")}
          onBack={back}
          skip
        />
      ) : null}
      {step === "when" ? (
        <Question
          label="Date or parsha"
          value={answers.when || ""}
          placeholder="פרשת מקץ, or Sunday night"
          onChange={(when) => setAnswers((current) => ({ ...current, when }))}
          onNext={() => setStep("where")}
          onBack={back}
        />
      ) : null}
      {step === "where" ? (
        <Question
          label="Where?"
          value={answers.address || ""}
          placeholder="48 Humboldt Street, Brooklyn"
          onChange={(address) => setAnswers((current) => ({ ...current, address }))}
          onNext={() => setStep("time")}
          onBack={back}
        />
      ) : null}
      {step === "time" ? (
        <div className="guide-block">
          <h2>What time?</h2>
          <div className="guide-choices">
            {["חצי שעה אחר מעריב", "אחר שחרית", "8:00"].map((time) => (
              <button key={time} type="button" className="guide-choice" onClick={() => setAnswer({ time }, "language")}>
                <strong>{time}</strong>
              </button>
            ))}
          </div>
          <Question label="Or type a time" value={answers.time || ""} placeholder="After maariv" onChange={(time) => setAnswers((current) => ({ ...current, time }))} onNext={() => setStep("language")} onBack={back} />
        </div>
      ) : null}
      {step === "language" ? (
        <ChoiceStep title="Which language for the wording?" options={[["hebrew", "Hebrew"], ["yiddish", "Yiddish"], ["english", "English"]]} onPick={(language) => setAnswer({ language: language as GuideLanguage }, "style")} onBack={back} />
      ) : null}
      {step === "style" ? (
        <ChoiceStep title="Which look?" options={[["chassidish", "Chassidish"], ["modern", "Modern"]]} onPick={(style) => setAnswer({ style: style as GuideStyle }, "ready")} onBack={back} />
      ) : null}
      {step === "ready" && template ? (
        <div className="guide-ready">
          <div className="guide-preview">
            <CardView template={template} state={{ ...sampleState(template), values: { ...sampleState(template).values, ...guideValues(template.fields, answers) }, nusach: guideNusach(answers.language) }} />
          </div>
          <h2>{template.name}</h2>
          <p className="form-note">This is your card. On the next screen you can download a PNG, a PDF, or a status video. The video style and music are already chosen, and you can change them.</p>
          <button type="button" className="btn solid guide-go" onClick={openCard}>Open my card</button>
          <p className="form-note">The address of this card includes the names and wording, so you can send the link.</p>
          <button type="button" className="btn ghost" onClick={back}>Change an answer</button>
        </div>
      ) : null}
    </div>
  );
}

function Question({
  label,
  hint,
  value,
  placeholder,
  onChange,
  onNext,
  onBack,
  skip,
}: {
  label: string;
  hint?: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onNext: () => void;
  onBack: () => void;
  skip?: boolean;
}) {
  return (
    <div className="guide-block">
      <h2>{label}</h2>
      {hint ? <p className="form-note">{hint}</p> : null}
      <input dir="auto" value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      <div className="guide-nav">
        <button type="button" className="btn ghost" onClick={onBack}>Back</button>
        {skip ? <button type="button" className="btn ghost" onClick={onNext}>Skip</button> : null}
        <button type="button" className="btn solid" onClick={onNext}>Next</button>
      </div>
    </div>
  );
}

function ChoiceStep({
  title,
  options,
  onPick,
  onBack,
}: {
  title: string;
  options: [string, string][];
  onPick: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <div className="guide-block">
      <h2>{title}</h2>
      <div className="guide-choices">
        {options.map(([id, label]) => (
          <button key={id} type="button" className="guide-choice" onClick={() => onPick(id)}>
            <strong>{label}</strong>
          </button>
        ))}
      </div>
      <button type="button" className="btn ghost" onClick={onBack}>Back</button>
    </div>
  );
}
