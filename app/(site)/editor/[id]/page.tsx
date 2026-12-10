import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTemplate } from "@/lib/templates";
import { EditorClient } from "./editor-client";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  const template = getTemplate(id);
  return { title: template ? template.name : "Editor" };
}

export default async function EditorPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const template = getTemplate(id);
  if (!template) notFound();
  return (
    <div className="wrap">
      <EditorClient template={template} />
    </div>
  );
}
