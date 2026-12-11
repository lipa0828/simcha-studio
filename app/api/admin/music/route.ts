import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { inspectAudio } from "@/lib/video/audio";
import { deleteTrack, listTracks, publicTrack, saveUpload, trackFile, updateTrack } from "@/lib/music-library";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ tracks: listTracks(false).map((track) => ({ ...publicTrack(track), enabled: track.enabled, kind: track.kind })) });
}

export async function POST(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || file.size <= 0) return NextResponse.json({ error: "Choose an audio file." }, { status: 400 });
  if (file.size > 20_000_000) return NextResponse.json({ error: "Audio files need to be under 20 MB." }, { status: 400 });
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!["m4a", "mp3", "wav", "aac", "ogg"].includes(ext)) {
    return NextResponse.json({ error: "Use an m4a, mp3, wav, aac, or ogg file." }, { status: 400 });
  }
  const tags = String(form.get("tags") || "").split(",").map((tag) => tag.trim()).filter(Boolean);
  const track = saveUpload(Buffer.from(await file.arrayBuffer()), ext, String(form.get("title") || file.name), tags);
  if (!track) return NextResponse.json({ error: "That file could not be saved." }, { status: 400 });
  const stored = trackFile(track);
  if (!stored) return NextResponse.json({ error: "That file could not be saved." }, { status: 400 });
  try {
    await inspectAudio(stored);
  } catch {
    deleteTrack(track.id);
    return NextResponse.json({ error: "That file has no playable audio." }, { status: 400 });
  }
  return NextResponse.json({ track: { ...publicTrack(track), enabled: true, kind: track.kind } });
}

export async function PATCH(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { id?: string; title?: string; tags?: string[]; enabled?: boolean } | null;
  if (!body?.id) return NextResponse.json({ error: "Missing track." }, { status: 400 });
  const track = updateTrack(body.id, body);
  if (!track) return NextResponse.json({ error: "Unknown track." }, { status: 404 });
  return NextResponse.json({ track: { ...publicTrack(track), enabled: track.enabled, kind: track.kind } });
}

export async function DELETE(request: Request) {
  const denied = await guardAdmin(request, { mutate: true });
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!deleteTrack(id)) return NextResponse.json({ error: "Unknown track." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
