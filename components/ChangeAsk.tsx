"use client";

import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import type { CardPatch } from "@/lib/card-patch";

const CHIPS = ["chipBigger", "chipPicture", "chipColors", "chipFormal"] as const;

export function ChangeAsk({
  templateId,
  state,
  onPatch,
  onUndo,
}: {
  templateId: string;
  state?: unknown;
  onPatch: (patch: CardPatch) => void;
  onUndo?: () => void;
}) {
  const { text } = useLocale();
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(line: string) {
    const request = line.trim();
    if (!request || busy) return;
    setBusy(true);
    setReply("");
    const response = await fetch("/api/assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        templateId,
        message: request.slice(0, 400),
        state: state ?? {},
        test: sessionStorage.getItem("simcha-owner-test") === "1",
      }),
    });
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
      <textarea dir="auto" value={message} placeholder={text("changePh")} rows={3} maxLength={400} onChange={(event) => setMessage(event.target.value)} />
      <div className="change-chips">
        {CHIPS.map((key) => (
          <button key={key} type="button" disabled={busy} onClick={() => void send(text(key))}>
            {text(key)}
          </button>
        ))}
      </div>
      <div className="hero-actions">
        <button className="btn solid" type="submit" disabled={busy}>{busy ? "…" : text("askSend")}</button>
        {onUndo ? <button className="btn ghost" type="button" onClick={onUndo}>{text("undo")}</button> : null}
      </div>
      {reply ? <p className="form-note" dir="auto">{reply}</p> : null}
    </form>
  );
}
