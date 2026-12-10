"use client";

import { useState } from "react";

type ReadyFile = { blob: Blob; filename: string; mime: string };

export function SendWhatsApp({ file, templateId }: { file: ReadyFile; templateId: string }) {
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function send() {
    setBusy(true);
    setNote("");
    const shared = new File([file.blob], file.filename, { type: file.mime });
    const canFileShare = typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [shared] });
    if (canFileShare) {
      try {
        await navigator.share({ files: [shared], title: "Simcha Studio", text: "A card from Simcha Studio" });
        setNote("Shared.");
        setBusy(false);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          setBusy(false);
          return;
        }
      }
    }
    const form = new FormData();
    form.set("file", shared);
    form.set("templateId", templateId);
    form.set("phone", phone);
    const response = await fetch("/api/share", { method: "POST", body: form });
    const payload = (await response.json().catch(() => null)) as { whatsapp?: string; error?: string } | null;
    if (!response.ok || !payload?.whatsapp) {
      setNote(payload?.error || "The link could not be made.");
      setBusy(false);
      return;
    }
    window.open(payload.whatsapp, "_blank", "noopener,noreferrer");
    setNote("WhatsApp opened with a link to the file. The link lasts seven days.");
    setBusy(false);
  }

  return (
    <div className="whatsapp-box">
      <button type="button" className="whatsapp-send" disabled={busy} onClick={() => void send()}>
        {busy ? "Preparing…" : "Send to WhatsApp"}
      </button>
      <label>
        <span>Phone number, optional</span>
        <input inputMode="tel" placeholder="15551234567" value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      {note ? <p className="form-note">{note}</p> : null}
    </div>
  );
}
