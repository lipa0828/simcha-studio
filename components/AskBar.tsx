"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

export function AskBar() {
  const { text } = useLocale();
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  if (pathname.startsWith("/admin")) return null;
  const editor = pathname.match(/^\/editor\/([a-z0-9-]{3,64})/);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const line = message.trim();
    if (!line || busy) return;
    setBusy(true);
    setReply("");
    if (editor) {
      const response = await fetch("/api/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: editor[1], message: line.slice(0, 400), state: {} }),
      });
      const payload = (await response.json().catch(() => null)) as { reply?: string; patch?: unknown; error?: string } | null;
      setReply(payload?.reply || payload?.error || "");
      if (payload?.patch) window.dispatchEvent(new CustomEvent("simcha-card-patch", { detail: payload.patch }));
    } else {
      const response = await fetch("/api/guide", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: line.slice(0, 400) }),
      });
      const payload = (await response.json().catch(() => null)) as { reply?: string; editorPath?: string; error?: string } | null;
      setReply(payload?.reply || payload?.error || "");
      if (payload?.editorPath) router.push(payload.editorPath);
    }
    setMessage("");
    setBusy(false);
  }

  return (
    <div className={open ? "ask-bar is-open" : "ask-bar"}>
      {open ? (
        <form onSubmit={send}>
          <label>
            <span>{text("ask")}</span>
            <input dir="auto" value={message} placeholder={text("askPh")} maxLength={400} onChange={(event) => setMessage(event.target.value)} />
          </label>
          <button className="btn solid" type="submit" disabled={busy}>{text("askSend")}</button>
          <button className="btn ghost" type="button" onClick={() => setOpen(false)}>{text("close")}</button>
          {reply ? <p dir="auto">{reply}</p> : null}
        </form>
      ) : (
        <button type="button" className="ask-open" onClick={() => setOpen(true)}>{text("ask")}</button>
      )}
    </div>
  );
}
