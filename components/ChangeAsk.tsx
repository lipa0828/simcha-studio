"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { captureCard } from "@/components/capture-card";
import type { CardPatch } from "@/lib/card-patch";

const CHIPS = ["chipBigger", "chipPicture", "chipColors", "chipFormal"] as const;

export function ChangeAsk({
  templateId,
  state,
  onPatch,
  onUndo,
  target,
  seed,
  seedTick = 0,
}: {
  templateId: string;
  state?: unknown;
  onPatch: (patch: CardPatch) => void;
  onUndo?: () => void;
  target?: { x?: number; y?: number; label?: string } | null;
  seed?: string;
  seedTick?: number;
}) {
  const { text } = useLocale();
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!seedTick || !seed) return;
    setMessage(seed);
    void send(seed);
    // The pill under the card asks this panel to send that exact line.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedTick]);

  async function send(line: string) {
    const request = line.trim();
    if (!request || busy) return;
    const started = Date.now();
    setBusy(true);
    setReply("");
    const card = document.querySelector<HTMLElement>("[data-card]");
    const image = card ? await captureCard(card, target?.x != null && target.y != null ? { x: target.x, y: target.y } : undefined) : null;
    const response = await fetch("/api/assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId,
        message: request.slice(0, 400),
        state: state ?? {},
        image,
        target: target || null,
        test: sessionStorage.getItem("simcha-owner-test") === "1",
      }),
    });
    const remain = 500 - (Date.now() - started);
    if (remain > 0) await new Promise((resolve) => setTimeout(resolve, remain));
    const payload = (await response.json().catch(() => null)) as { reply?: string; patch?: CardPatch | null; error?: string; refused?: boolean; upload?: boolean } | null;
    if (payload?.upload) window.dispatchEvent(new CustomEvent("simcha-add-picture"));
    if (payload?.patch && !payload.refused) onPatch(payload.patch);
    setReply(payload?.reply || payload?.error || "");
    setMessage("");
    setBusy(false);
  }

  return (
    <form
      className="change-ask"
      onSubmit={(event) => {
        event.preventDefault();
        void send(message);
      }}
    >
      <h2>{text("changeTitle")}</h2>
      {target?.label ? <p className="ask-badge">{target.label}</p> : null}
      <textarea dir="auto" value={message} placeholder={text("changePh")} rows={3} maxLength={400} onChange={(event) => setMessage(event.target.value)} />
      <div className="change-chips">
        {CHIPS.map((key) => (
          <button key={key} type="button" disabled={busy} onClick={() => void send(text(key))}>
            {text(key)}
          </button>
        ))}
      </div>
      <div className="hero-actions">
        <button className="btn solid" type="submit" disabled={busy}>{busy ? text("thinking") : text("askSend")}</button>
      </div>
      {busy ? <p className="thinking" role="status"><i />{text("thinking")}</p> : null}
      {reply ? <p className="form-note" dir="auto">{reply}</p> : null}
      {reply && onUndo ? <button className="btn ghost" type="button" onClick={onUndo}>{text("undoAi")}</button> : null}
    </form>
  );
}
