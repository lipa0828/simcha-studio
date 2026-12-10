"use client";

import { useEffect, useState } from "react";
import { CustomerQuestions } from "@/components/CustomerQuestions";
import { DesignAssistant } from "@/components/DesignAssistant";
import { adminCsrf, setAdminCsrf } from "@/lib/admin-csrf";

type Message = { id: string; at: string; name: string; email: string; phone?: string; simcha?: string; message: string };
type PrintOrder = { id: string; at: string; templateId: string; quantity: number; paper: string; method: string; phone: string };

function PrintOrders() {
  const [orders, setOrders] = useState<PrintOrder[]>([]);
  useEffect(() => {
    void fetch("/api/admin/orders").then(async (response) => {
      if (!response.ok) return;
      const body = (await response.json()) as { orders: PrintOrder[] };
      setOrders(body.orders || []);
    });
  }, []);
  return (
    <section className="admin-card">
      <h2>Print requests</h2>
      {orders.length === 0 ? <p className="quiet">No print requests yet.</p> : null}
      {orders.map((order) => (
        <article key={order.id}>
          <strong>{order.quantity}</strong> · {order.paper} · {order.method} · {order.templateId}
          <div>{order.phone}</div>
        </article>
      ))}
    </section>
  );
}

export function AdminClient() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [notice, setNotice] = useState("");

  async function refresh() {
    const response = await fetch("/api/admin/messages");
    if (response.status === 401) {
      setAuthed(false);
      return;
    }
    const body = (await response.json()) as { messages: Message[]; csrf?: string };
    setMessages(body.messages || []);
    if (body.csrf) setAdminCsrf(body.csrf);
    setAuthed(true);
  }

  useEffect(() => {
    void refresh();
  }, []);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; csrf?: string } | null;
    if (!response.ok) {
      setError(body?.error || "Sign-in failed.");
      return;
    }
    if (body?.csrf) setAdminCsrf(body.csrf);
    setPassword("");
    await refresh();
  }

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/upload", { method: "POST", body: form, headers: { "x-csrf-token": adminCsrf() } });
    const body = (await response.json().catch(() => null)) as { error?: string; id?: string } | null;
    if (!response.ok) {
      setError(body?.error || "Upload failed.");
      return;
    }
    setNotice(`Saved design ${body?.id}. Open it from its category shelf.`);
    event.currentTarget.reset();
  }

  if (authed === null) return <p>Checking the desk key…</p>;

  if (!authed) {
    return (
      <form className="admin-card" onSubmit={login}>
        <h2>Admin</h2>
        <p className="form-note">The password comes from the ADMIN_PASSWORD environment variable.</p>
        <label>
          <span>Password</span>
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
        </label>
        {error ? <p className="error-note">{error}</p> : null}
        <button type="submit">Unlock</button>
      </form>
    );
  }

  return (
    <>
    <div className="admin-layout">
      <form className="admin-card" onSubmit={upload}>
        <h2>Add a design</h2>
        <p className="form-note">Upload a template JSON file and, for a photograph, a background with no text. See content/template.example.json.</p>
        <label>
          <span>Template JSON</span>
          <input name="template" type="file" accept="application/json,.json" required />
        </label>
        <label>
          <span>Background image</span>
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
        </label>
        {error ? <p className="error-note">{error}</p> : null}
        {notice ? <p className="form-note">{notice}</p> : null}
        <button type="submit">Save design</button>
        <button
          type="button"
          onClick={async () => {
            await fetch("/api/admin/logout", { method: "POST", headers: { "x-csrf-token": adminCsrf() } });
            setAuthed(false);
          }}
        >
          Lock
        </button>
      </form>
      <div>
        <h2>Messages</h2>
        <div className="message-list">
          {messages.length === 0 ? <p className="quiet">No messages yet.</p> : null}
          {messages.map((message) => (
            <article key={message.id}>
              <strong>{message.name}</strong> · {message.simcha || "General"}
              <div>{message.email}{message.phone ? ` · ${message.phone}` : ""}</div>
              <p>{message.message}</p>
              <small>{new Date(message.at).toLocaleString()}</small>
            </article>
          ))}
        </div>
      </div>
    </div>
    <DesignAssistant />
    <CustomerQuestions />
    <PrintOrders />
    </>
  );
}
