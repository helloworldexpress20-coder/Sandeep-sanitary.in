import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invalid, unauthorized, verifyAdmin } from "@/lib/admin-api";
import { getOwnerEmail } from "@/lib/auth";
import { getOrders, getSettings, sqlGet, updateOrderStatusRecord } from "@/lib/db";
import { sendOwnerNotification } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";

const statusSchema = z.object({
  status: z.enum(["pending_confirmation", "confirmed", "preparing", "ready_for_pickup", "picked_up", "cancelled"]),
  note: z.string().trim().max(300).default("")
});

const transitions: Record<OrderStatus, OrderStatus[]> = {
  pending_confirmation: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready_for_pickup", "cancelled"],
  ready_for_pickup: ["picked_up", "cancelled"],
  picked_up: [],
  cancelled: []
};

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  if (!(await verifyAdmin())) return unauthorized();
  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId < 1) return invalid("Invalid order number.");

  const parsed = statusSchema.safeParse(await request.json());
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? "Choose a valid order status.");

  const current = await sqlGet<{
      id: number;
      order_number: string;
      status: OrderStatus;
      customer_name: string;
      customer_phone: string;
      total: number;
    }>("SELECT id, order_number, status, customer_name, customer_phone, total FROM orders WHERE id = ?", [orderId]);
  if (!current) return invalid("Order not found.");
  if (!transitions[current.status].includes(parsed.data.status)) {
    return invalid(`The order cannot move from ${current.status.replaceAll("_", " ")} to ${parsed.data.status.replaceAll("_", " ")}.`);
  }

  await updateOrderStatusRecord({
    orderId,
    previousStatus: current.status,
    nextStatus: parsed.data.status,
    note: parsed.data.note,
    changedBy: getOwnerEmail()
  });

  const settings = await getSettings();
  await sendOwnerNotification(
    `Order ${current.order_number} status updated — Sandeep Sanitary`,
    [
      `Order ${current.order_number} status changed from ${current.status.replaceAll("_", " ")} to ${parsed.data.status.replaceAll("_", " ")}.`,
      "",
      `Customer: ${current.customer_name}`,
      `Mobile: ${current.customer_phone}`,
      `Total: ${formatCurrency(current.total)}`,
      `Pickup location: ${settings.address}`,
      `Admin note: ${parsed.data.note || "None"}`
    ].join("\n")
  );
  return NextResponse.json({ ok: true, order: (await getOrders()).find((order) => order.id === orderId) });
}
