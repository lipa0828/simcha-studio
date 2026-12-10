import type { Metadata } from "next";
import { AdminClient } from "./admin-client";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <div className="wrap">
      <div className="page-title">
        <p className="eyebrow">Studio desk</p>
        <h1>Templates, messages, and designs</h1>
      </div>
      <AdminClient />
    </div>
  );
}
