import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/auth";
import { readOrders } from "@/lib/print-orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await guardAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ orders: readOrders().slice().reverse() });
}
