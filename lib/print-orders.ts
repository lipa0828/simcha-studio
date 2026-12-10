import crypto from "crypto";
import fs from "fs";
import path from "path";
import { dataDir } from "./paths";

export type PrintOrder = {
  id: string;
  at: string;
  templateId: string;
  quantity: number;
  paper: string;
  method: "delivery" | "pickup";
  phone: string;
  note: string;
};

function file(): string {
  return path.join(dataDir(), "studio", "print-orders.json");
}

export function readOrders(): PrintOrder[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(file(), "utf8")) as PrintOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function createOrder(input: { templateId: string; quantity: number; paper: string; method: string; phone: string; note?: string }): PrintOrder | null {
  const phone = input.phone.replace(/[^\d+]/g, "").slice(0, 20);
  if (phone.length < 8) return null;
  const order: PrintOrder = {
    id: crypto.randomBytes(6).toString("hex"),
    at: new Date().toISOString(),
    templateId: input.templateId.slice(0, 64),
    quantity: Math.min(500, Math.max(1, Math.floor(input.quantity) || 1)),
    paper: ["card", "pearl", "linen"].includes(input.paper) ? input.paper : "card",
    method: input.method === "delivery" ? "delivery" : "pickup",
    phone,
    note: String(input.note || "").slice(0, 240),
  };
  const orders = readOrders();
  orders.push(order);
  fs.mkdirSync(path.dirname(file()), { recursive: true });
  fs.writeFileSync(file(), JSON.stringify(orders, null, 2));
  return order;
}
