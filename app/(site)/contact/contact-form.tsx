"use client";

import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";

const simchas = [
  "Shalom Zachor",
  "Vach Nacht",
  "Bris",
  "Pidyon Haben",
  "Kiddush",
  "Upsherin",
  "Bar Mitzvah",
  "Tenoyim",
  "Vort",
  "L'chaim",
  "Bavarfen",
  "Wedding",
  "Sheva Brachos",
  "Video invitation",
  "Something else",
];

export function ContactForm({ topic }: { topic?: string }) {
  const { text } = useLocale();
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setPending(false);
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error || "The message could not be saved.");
      return;
    }
    setSent(true);
  }

  if (sent) {
    return <p className="admin-card">{text("contactSaved")}</p>;
  }

  return (
    <form className="contact-form" onSubmit={onSubmit}>
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label>
        <span>{text("contactName")}</span>
        <input name="name" required />
      </label>
      <label>
        <span>{text("contactEmail")}</span>
        <input name="email" type="email" required dir="ltr" />
      </label>
      <label>
        <span>{text("contactPhone")}</span>
        <input name="phone" dir="ltr" />
      </label>
      <label>
        <span>{text("contactSimcha")}</span>
        <select name="simcha" defaultValue={topic === "video" ? "Video invitation" : "Shalom Zachor"}>
          {simchas.map((simcha) => (
            <option key={simcha}>{simcha}</option>
          ))}
        </select>
      </label>
      <label>
        <span>{text("contactMessage")}</span>
        <textarea name="message" required placeholder={text("contactPh")} />
      </label>
      {error ? <p className="error-note">{error}</p> : null}
      <button type="submit" disabled={pending}>{pending ? "…" : text("contactSend")}</button>
    </form>
  );
}
