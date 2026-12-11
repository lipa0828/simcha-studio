"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/LocaleProvider";

export default function ReopenPage() {
  const { text } = useLocale();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const pasted = link.trim();
    if (pasted) {
      try {
        const url = new URL(pasted, window.location.origin);
        if (url.origin === window.location.origin && (url.pathname.startsWith("/editor/") || url.pathname.startsWith("/mine/"))) {
          router.push(`${url.pathname}${url.search}`);
          return;
        }
      } catch {
        if (pasted.startsWith("/editor/") || pasted.startsWith("/mine/")) {
          router.push(pasted);
          return;
        }
      }
    }
    const response = await fetch("/api/mine/find", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const payload = (await response.json().catch(() => null)) as { path?: string } | null;
    if (!response.ok || !payload?.path) {
      setError(text("reopenMissing"));
      return;
    }
    router.push(payload.path);
  }

  return (
    <div className="wrap narrow">
      <form className="start-form" onSubmit={submit}>
        <p className="eyebrow">{text("howTitle")}</p>
        <h1>{text("reopenTitle")}</h1>
        <p className="lede">{text("reopenLede")}</p>
        <label>
          <span>{text("copyLink")}</span>
          <input value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://" />
        </label>
        <label>
          <span>{text("reopenEmail")}</span>
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </label>
        {error ? <p className="error-note">{error}</p> : null}
        <button className="btn solid" type="submit">{text("reopenGo")}</button>
      </form>
    </div>
  );
}
