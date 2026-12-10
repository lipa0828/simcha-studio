"use client";

import { useState } from "react";
import Link from "next/link";
import { encodeCardLink } from "@/lib/card-link";
import { matchingCards } from "@/lib/match-set";
import type { CardState, Template } from "@/lib/types";

const SIZES = [
  ["square", "WhatsApp square"],
  ["story", "Status 9:16"],
  ["a5", "A5"],
  ["letter", "Letter"],
  ["poster", "Poster"],
] as const;

export function CardExtras({ template, state }: { template: Template; state: CardState }) {
  const [live, setLive] = useState("");
  const [mine, setMine] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const mates = matchingCards(template.category);

  async function publishLive() {
    const response = await fetch("/api/live", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: template.id, state }),
    });
    const payload = (await response.json().catch(() => null)) as { path?: string; ownerPath?: string } | null;
    if (payload?.path) setLive(payload.ownerPath || payload.path);
  }

  async function saveMine(email: string) {
    const response = await fetch("/api/mine", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, cards: [{ templateId: template.id, name: template.name, state }] }),
    });
    const payload = (await response.json().catch(() => null)) as { path?: string; error?: string } | null;
    setMine(payload?.path || payload?.error || "");
  }

  async function download(size: string) {
    const format = size === "a5" || size === "letter" || size === "poster" ? "pdf" : "png";
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ templateId: template.id, format, size, ...state }),
    });
    if (!response.ok) return;
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${template.id}-${size}.${format}`;
    link.click();
  }

  return (
    <div className="card-extras">
      <h3>Share and print</h3>
      <button type="button" className="btn ghost" onClick={() => void publishLive()}>Make a live page</button>
      {live ? (
        <p>
          <a href={live}>Your private link</a>
          {live.includes("key=") ? <img src={`/api/live/${live.split("/s/")[1]?.split("?")[0]}/qr`} alt="QR code" className="live-qr" /> : null}
        </p>
      ) : null}
      <div className="inline-actions">
        {SIZES.map(([id, label]) => (
          <button key={id} type="button" onClick={() => void download(id)}>{label}</button>
        ))}
      </div>
      {mates.length ? (
        <div>
          <p className="form-note">Make the matching set</p>
          <div className="match-set">
          {mates.map((match) => {
            const href = `/editor/${match.id}?d=${encodeCardLink({ values: state.values, nusach: state.nusach, overrides: state.overrides })}`;
            return <Link key={match.id} className="chip" href={href}>{match.name}</Link>;
          })}
          </div>
        </div>
      ) : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void saveMine(String(data.get("email") || ""));
        }}
      >
        <p className="form-note">My cards</p>
        <input name="email" type="email" placeholder="Email, optional" />
        <button type="submit">Save a magic link</button>
        {mine ? <p><a href={mine}>{mine}</a></p> : null}
      </form>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const response = await fetch("/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              templateId: template.id,
              quantity: Number(data.get("quantity") || 25),
              paper: String(data.get("paper") || "card"),
              method: String(data.get("method") || "pickup"),
              phone: String(data.get("phone") || ""),
            }),
          });
          setOrderNote(response.ok ? "Request sent. We'll confirm by phone. No payment yet." : "Add a phone number.");
        }}
      >
        <p className="form-note">Order prints</p>
        <input name="quantity" type="number" min={1} defaultValue={25} />
        <select name="paper">
          <option value="card">Card stock</option>
          <option value="pearl">Pearl</option>
          <option value="linen">Linen</option>
        </select>
        <select name="method">
          <option value="pickup">Pickup</option>
          <option value="delivery">Delivery</option>
        </select>
        <input name="phone" placeholder="Phone" required />
        <button type="submit">Request prints</button>
        {orderNote ? <p className="form-note">{orderNote}</p> : null}
      </form>
    </div>
  );
}
