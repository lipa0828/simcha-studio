import { NextResponse } from "next/server";
import { listTracks, publicTrack } from "@/lib/music-library";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const tracks = listTracks(true).map(publicTrack);
  return NextResponse.json({ tracks });
}
