"use client";

import { useState } from "react";
import type { CardPatch } from "@/lib/card-patch";
import type { CardState } from "@/lib/types";

export function CardHelper({
  templateId,
  state,
  onPatch,
}: {
  templateId: string;
  state: CardState;
  onPatch: (patch: CardPatch) => void;
}) {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(event?: React.FormEvent) {
    event?.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setBusy(true);
    setError("");
    const response = await fetch("/api/assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId, message: text.slice(0, 400), state }),
    });
    const payload = (await response.json().catch(() => null)) as { reply?: string; patch?: CardPatch | null; error?: string } | null;
    if (!response.ok || !payload) {
      setError(payload?.error || "The helper could not answer.");
      setBusy(false);
      return;
    }
    setReply(payload.reply || "");
    if (payload.patch) onPatch(payload.patch);
    setMessage("");
    setBusy(false);
  }

  return (
    <form className="card-helper" onSubmit={send}>
      <strong>Ask about this card</strong>
      <p className="form-note">Change the names, the wording, the size, the color, or a background this design already offers. It cannot add or remove designs.</p>
      <label>
        <span>Request</span>
        <textarea
          dir="auto"
          maxLength={400}
          value={message}
          placeholder="Make the text gold, or move the address down."
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>
      {reply ? <p className="form-note" dir="auto">{reply}</p> : null}
      {error ? <p className="error-note">{error}</p> : null}
      <button type="button" disabled={busy} onClick={() => void send()}>
        {busy ? "Working…" : "Apply to this card"}
      </button>
    </form>
  );
}
