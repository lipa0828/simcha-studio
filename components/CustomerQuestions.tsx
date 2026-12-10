"use client";

import { useEffect, useState } from "react";
import { adminCsrf, setAdminCsrf } from "@/lib/admin-csrf";
import type { Conversation, Insights } from "@/lib/conversations";
import type { LearnedNote } from "@/lib/learned-notes";

type Payload = { conversations: Conversation[]; insights: Insights; notes: LearnedNote[]; csrf?: string; error?: string };

export function CustomerQuestions() {
  const [data, setData] = useState<Payload | null>(null);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const response = await fetch("/api/admin/questions");
    if (!response.ok) return;
    const body = (await response.json()) as Payload;
    if (body.csrf) setAdminCsrf(body.csrf);
    setData(body);
  }

  useEffect(() => {
    void load();
  }, []);

  async function run(body: Record<string, string>) {
    setBusy(true);
    setNotice("");
    const response = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": adminCsrf() },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => null)) as Payload | null;
    if (!response.ok || !payload) {
      setNotice("That did not save.");
      setBusy(false);
      return;
    }
    if (payload.csrf) setAdminCsrf(payload.csrf);
    if (payload.conversations) setData(payload);
    if (body.action === "draft") setNotice(payload.error || "Draft is in the design assistant. It is not on the site until you publish it.");
    setBusy(false);
  }

  const needle = query.trim().toLowerCase();
  const rows = (data?.conversations || []).filter((item) => {
    if (!needle) return true;
    const blob = `${item.category} ${item.templateId} ${item.outcome} ${item.turns.map((turn) => turn.text).join(" ")}`.toLowerCase();
    return blob.includes(needle);
  });

  return (
    <section className="ai-desk" aria-label="Customer questions">
      <div className="section-head">
        <div>
          <p className="eyebrow">Customer questions</p>
          <h2>What people asked</h2>
          <p>Only you can see this. Notes you approve are given to the card helper next time.</p>
        </div>
      </div>
      {notice ? <p className="form-note">{notice}</p> : null}
      <div className="ai-grid">
        <div className="admin-card">
          <label>
            <span>Search</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Chanukah, a name, refused" />
          </label>
          <div className="message-list">
            {rows.length === 0 ? <p className="quiet">No conversations yet.</p> : null}
            {rows.map((item) => (
              <article key={item.id}>
                <strong>{item.category || "General"}</strong> · {item.outcome || "abandoned"}
                <div>{item.page}{item.templateId ? ` · ${item.templateId}` : ""}</div>
                {item.turns.map((turn, index) => (
                  <p key={`${item.id}-${index}`} dir="auto">
                    <b>{turn.role === "user" ? "Customer" : "Helper"}:</b> {turn.text}
                  </p>
                ))}
                <small>{new Date(item.startedAt).toLocaleString()}</small>
              </article>
            ))}
          </div>
        </div>
        <div className="ai-side">
          <div className="admin-card">
            <h3>Insights</h3>
            <p className="form-note">Most asked</p>
            <ul>
              {(data?.insights.simchaTypes || []).slice(0, 6).map((item) => (
                <li key={item.category}>{item.category}: {item.count}</li>
              ))}
            </ul>
            <p className="form-note">Styles</p>
            <ul>
              {(data?.insights.styles || []).slice(0, 6).map((item) => (
                <li key={item.style}>{item.style}: {item.count}</li>
              ))}
            </ul>
            <p className="form-note">Designs</p>
            <ul>
              {(data?.insights.designs || []).slice(0, 6).map((item) => (
                <li key={item.templateId}>{item.templateId}: {item.count}</li>
              ))}
            </ul>
            <p className="form-note">Could not fill</p>
            {(data?.insights.unfulfilled || []).length === 0 ? <p className="quiet">None yet.</p> : null}
            {(data?.insights.unfulfilled || []).map((item) => (
              <p key={item.id} dir="auto">{item.text}</p>
            ))}
            <p className="form-note">Suggested next designs</p>
            {(data?.insights.suggestions || []).map((item) => (
              <p key={item.id} className="ai-row">
                <span>{item.title}</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void run({ action: "draft", title: item.title, brief: item.brief, category: item.category })}
                >
                  Draft this
                </button>
              </p>
            ))}
          </div>
          <div className="admin-card">
            <h3>Learned notes</h3>
            <button type="button" disabled={busy} onClick={() => void run({ action: "propose" })}>Propose from questions</button>
            {(data?.notes || []).map((note) => (
              <article key={note.id} className="ai-idea">
                <p>{note.text}</p>
                <small>{note.status}</small>
                <label>
                  <span>Wording</span>
                  <input
                    defaultValue={note.text}
                    onBlur={(event) => {
                      const text = event.target.value.trim();
                      if (text && text !== note.text) void run({ action: "edit", id: note.id, text });
                    }}
                  />
                </label>
                <div className="inline-actions">
                  {note.status !== "approved" ? (
                    <button type="button" disabled={busy} onClick={() => void run({ action: "approve", id: note.id })}>Approve</button>
                  ) : null}
                  <button type="button" disabled={busy} onClick={() => void run({ action: "delete-note", id: note.id })}>Delete</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
