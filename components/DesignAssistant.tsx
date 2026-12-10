"use client";

import { useEffect, useState } from "react";
import { CardView } from "@/components/CardView";
import { categoryLabel } from "@/lib/categories";
import { sampleState } from "@/lib/samples";
import { adminCsrf, setAdminCsrf } from "@/lib/admin-csrf";
import type { AssistantState } from "@/lib/assistant-types";

type Payload = AssistantState & { error?: string };

export function DesignAssistant() {
  const [state, setState] = useState<Payload | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/admin/ai");
    if (response.status === 401) return;
    const body = (await response.json()) as Payload & { csrf?: string };
    if (body.csrf) setAdminCsrf(body.csrf);
    setState(body);
  }

  useEffect(() => {
    void load();
  }, []);

  async function run(body: Record<string, string>) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-csrf-token": adminCsrf() },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => null)) as (Payload & { csrf?: string }) | null;
    if (!response.ok || !payload) {
      setError("The desk could not reach the assistant.");
      setBusy(false);
      return;
    }
    if (payload.csrf) setAdminCsrf(payload.csrf);
    setState(payload);
    if (payload.error) setError(payload.error);
    setBusy(false);
  }

  async function send(event?: React.FormEvent) {
    event?.preventDefault();
    const text = message.trim();
    if (!text || busy) return;
    setMessage("");
    await run({ action: "chat", message: text });
  }

  return (
    <section className="ai-desk" aria-label="Design assistant">
      <div className="section-head">
        <div>
          <p className="eyebrow">Design assistant</p>
          <h2>Ask for a card</h2>
          <p>English, Yiddish, or Hebrew. New designs stay in preview until you publish them. Hiding a card can be undone.</p>
        </div>
      </div>

      {state && !state.configured ? (
        <p className="ai-banner">
          No AI key is set. Add <code>AI_API_KEY</code> on the server. <code>AI_BASE_URL</code> defaults to https://api.openai.com/v1 and <code>AI_MODEL</code> defaults to gpt-4o-mini. Optional <code>AI_IMAGE_MODEL</code> draws an original background; without it, new cards use the built-in panels. Uploads and messages still work.
        </p>
      ) : null}
      {state?.configured ? (
        <p className="form-note">
          {state.mock ? "Practice mode, no API key. " : ""}
          Model {state.model}
          {state.baseHost ? ` via ${state.baseHost}` : ""}
          {state.imageModel ? `. Backgrounds: ${state.imageModel}` : ". Backgrounds: original panels, until AI_IMAGE_MODEL is set."}
        </p>
      ) : null}
      {error ? <p className="error-note">{error}</p> : null}

      <div className="ai-grid">
        <form className="admin-card ai-chat" onSubmit={send}>
          <div className="ai-log" aria-live="polite">
            {(state?.chat.length || 0) === 0 ? <p className="quiet">Try “add a Chanukah design in gold” or “make 3 more upsherin designs”.</p> : null}
            {state?.chat.map((turn, index) => (
              <p key={`${turn.at}-${index}`} className={turn.role === "user" ? "ai-bubble is-user" : "ai-bubble"} dir="auto">
                {turn.content}
              </p>
            ))}
          </div>
          <label>
            <span>Request</span>
            <textarea
              value={message}
              dir="auto"
              placeholder="Add a design, hide one, or ask what customers have been requesting."
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send();
                }
              }}
            />
          </label>
          <div className="inline-actions">
            <button type="submit" disabled={busy || !state?.configured}>
              {busy ? "Working…" : "Send"}
            </button>
            <button type="button" disabled={busy || !state?.configured} onClick={() => void run({ action: "ideas" })}>
              Ideas from customer messages
            </button>
            <button type="button" disabled={busy || !state?.undoCount} onClick={() => void run({ action: "undo" })}>
              Undo last change
            </button>
          </div>
        </form>

        <div className="ai-side">
          <div className="admin-card">
            <h3>Preview, not live</h3>
            {(state?.drafts.length || 0) === 0 ? <p className="quiet">Nothing is waiting. A new or edited card shows here before it is published.</p> : null}
            <div className="ai-drafts">
              {state?.drafts.map((draft) => (
                <article key={draft.id} className="ai-draft">
                  <CardView template={draft.template} state={sampleState(draft.template)} />
                  <div>
                    <strong>{draft.template.name}</strong>
                    <p className="form-note">{categoryLabel(draft.template.category)}. {draft.summary}</p>
                    <div className="inline-actions">
                      <button type="button" className="is-solid" disabled={busy} onClick={() => void run({ action: "publish", id: draft.id })}>
                        Publish
                      </button>
                      <button type="button" disabled={busy} onClick={() => void run({ action: "discard", id: draft.id })}>
                        Discard
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="admin-card">
            <h3>Ideas from customers</h3>
            {(state?.ideas.length || 0) === 0 ? <p className="quiet">Ask for ideas after customers write in through the contact form.</p> : null}
            {state?.ideas.map((idea) => (
              <article key={idea.id} className="ai-idea">
                <strong>{idea.title}</strong>
                <p>{idea.brief}</p>
                <button type="button" disabled={busy} onClick={() => void run({ action: "create-idea", ideaId: idea.id })}>
                  Create this
                </button>
              </article>
            ))}
          </div>

          <div className="admin-card">
            <h3>History</h3>
            <p className="form-note">Every add, edit, hide, publish, and delete is kept here. Undo steps back. Restore jumps to an earlier shelf. Deletes stay in the trash until you restore them.</p>
            {(state?.history || []).filter((item) => item.source !== "start").length === 0 ? <p className="quiet">No catalog changes yet.</p> : null}
            {(state?.history || [])
              .filter((item) => item.source !== "start")
              .slice()
              .reverse()
              .map((item) => (
                <p key={item.id} className="ai-row">
                  <span>{item.summary}</span>
                  {item.current ? <em>Current</em> : (
                    <button type="button" disabled={busy} onClick={() => void run({ action: "restore", id: item.id })}>
                      Restore
                    </button>
                  )}
                </p>
              ))}
          </div>

          <div className="admin-card">
            <h3>Off the shelf</h3>
            {(state?.hidden.length || 0) === 0 ? <p className="quiet">Hidden cards show up here, with a way back.</p> : null}
            {state?.hidden.map((item) => (
              <p key={item.id} className="ai-row">
                <span>{item.name}</span>
                <button type="button" disabled={busy} onClick={() => void run({ action: "unhide", id: item.id })}>
                  Undo hide
                </button>
              </p>
            ))}
            {state?.pendingDeletes.map((item) => (
              <div key={item.id} className="ai-row">
                <span>Delete {item.name} permanently?</span>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Permanently delete “${item.name}”? Undo can still bring it back once.`)) {
                      void run({ action: "confirm-delete", id: item.id });
                    }
                  }}
                >
                  Confirm delete
                </button>
                <button type="button" disabled={busy} onClick={() => void run({ action: "cancel-delete", id: item.id })}>
                  Keep it
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
