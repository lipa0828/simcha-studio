"use client";

import { useState } from "react";

export function LiveActions({
  id,
  owner,
  ownerKey,
  wishId,
  hidden,
  rsvp,
  coming,
}: {
  id: string;
  owner?: boolean;
  ownerKey?: string;
  wishId?: string;
  hidden?: boolean;
  rsvp?: boolean;
  coming?: number;
}) {
  const [note, setNote] = useState("");

  async function send(action: string, extra: Record<string, string | number>) {
    const response = await fetch(`/api/live/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, key: ownerKey, ...extra }),
    });
    setNote(response.ok ? "Saved." : "That did not save.");
    if (response.ok) window.location.reload();
  }

  if (wishId) {
    return hidden ? <small>Hidden</small> : <button type="button" onClick={() => void send("hide", { wishId })}>Hide</button>;
  }

  return (
    <div className="live-forms">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          void send("wish", { name: String(data.get("name") || ""), text: String(data.get("text") || "") });
        }}
      >
        <h3>Leave a wish</h3>
        <input name="name" placeholder="Your name" />
        <input name="text" placeholder="Mazel tov" required />
        <button className="btn solid" type="submit">Send</button>
      </form>
      {rsvp ? (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            void send("rsvp", { name: String(data.get("name") || ""), count: Number(data.get("count") || 1) });
          }}
        >
          <h3>RSVP {owner ? `· ${coming || 0} coming` : ""}</h3>
          <input name="name" placeholder="Name" />
          <input name="count" type="number" min={1} max={12} defaultValue={1} />
          <button className="btn solid" type="submit">I'll be there</button>
        </form>
      ) : null}
      {note ? <p className="form-note">{note}</p> : null}
    </div>
  );
}
