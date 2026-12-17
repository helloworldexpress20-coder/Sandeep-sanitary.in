"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Store
} from "lucide-react";
import type { OrderStatus, StorePickupOrder } from "@/lib/types";
import { formatCurrency, formatDate, getWhatsAppUrl } from "@/lib/utils";
import { AdminButton, AdminCard, AdminPageHeader, EmptyAdminState } from "@/components/admin/admin-ui";

const statusLabels: Record<OrderStatus, string> = {
  pending_confirmation: "Pending Confirmation",
  confirmed: "Confirmed",
  preparing: "Preparing Order",
  ready_for_pickup: "Ready for Pickup",
  picked_up: "Picked Up",
  cancelled: "Cancelled"
};

const nextStatuses: Record<OrderStatus, OrderStatus[]> = {
  pending_confirmation: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready_for_pickup", "cancelled"],
  ready_for_pickup: ["picked_up", "cancelled"],
  picked_up: [],
  cancelled: []
};

function statusStyle(status: OrderStatus) {
  if (status === "picked_up") return "success";
  if (status === "cancelled") return "danger";
  if (status === "pending_confirmation") return "warning";
  return "neutral";
}

export function AdminOrders() {
  const [orders, setOrders] = useState<StorePickupOrder[]>([]);
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");
  const [busyId, setBusyId] = useState(0);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<number, string>>({});

  const load = async () => {
    const response = await fetch("/api/admin/orders");
    const payload = await response.json();
    setOrders(payload.orders ?? []);
  };

  useEffect(() => { load(); }, []);

  const filteredOrders = useMemo(
    () => filter === "all" ? orders : orders.filter((order) => order.status === filter),
    [filter, orders]
  );

  const updateStatus = async (order: StorePickupOrder, status: OrderStatus) => {
    setBusyId(order.id);
    setError("");
    const response = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, note: notes[order.id] ?? "" })
    });
    const payload = await response.json();
    setBusyId(0);
    if (!response.ok) {
      setError(payload.error ?? "Could not update this order.");
      return;
    }
    setNotes((current) => ({ ...current, [order.id]: "" }));
    await load();
  };

  return (
    <div>
      <AdminPageHeader
        eyebrow="Store pickup orders"
        title="Orders"
        description="Confirm stock and final prices, prepare the order, and mark it ready when the customer can collect it. Orders are never shipped or paid online."
      />
      {error ? <p className="mt-5 rounded-2xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : null}
      <div className="mt-7 flex flex-wrap gap-2">
        {(["all", "pending_confirmation", "confirmed", "preparing", "ready_for_pickup", "picked_up", "cancelled"] as const).map((status) => (
          <AdminButton key={status} variant={filter === status ? "primary" : "secondary"} onClick={() => setFilter(status)}>
            {status === "all" ? "All orders" : statusLabels[status]}
          </AdminButton>
        ))}
      </div>

      <div className="mt-7 space-y-5">
        {filteredOrders.map((order) => {
          const available = nextStatuses[order.status];
          return (
            <AdminCard key={order.id} className="overflow-hidden">
              <div className="flex flex-col gap-5 border-b border-slate-100 bg-slate-50 p-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-xl font-bold text-navy">{order.orderNumber}</h2>
                    <span className={`status-pill ${statusStyle(order.status)}`}>{statusLabels[order.status]}</span>
                  </div>
                  <p className="mt-2 text-xs text-slate-400">Placed {formatDate(order.createdAt)} · Store pickup · Pay at shop</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href={`tel:${order.customerPhone}`} className="button-secondary min-h-10 px-4 py-2 text-xs"><Phone className="h-3.5 w-3.5" /> Call customer</a>
                  <a href={getWhatsAppUrl(order.customerPhone, `Hello ${order.customerName}, Sandeep Sanitary is following up about order ${order.orderNumber}.`)} target="_blank" rel="noopener noreferrer" className="button-primary min-h-10 px-4 py-2 text-xs"><MessageCircle className="h-3.5 w-3.5" /> WhatsApp customer</a>
                </div>
              </div>

              <div className="grid gap-7 p-5 lg:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-teal">Customer</p>
                  <p className="mt-3 font-bold text-navy">{order.customerName}</p>
                  <p className="mt-1 text-sm text-slate-600">{order.customerPhone}</p>
                  {order.customerEmail ? <p className="mt-1 text-sm text-slate-600">{order.customerEmail}</p> : null}
                  {order.customerNote ? <p className="mt-4 rounded-2xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">Note: {order.customerNote}</p> : null}
                  <div className="mt-5 rounded-2xl border border-slate-100 p-4 text-sm">
                    <p className="flex items-center gap-2 font-bold text-navy"><Store className="h-4 w-4 text-teal" /> Store pickup only</p>
                    <p className="mt-2 flex items-start gap-2 text-slate-500"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal" /> Ichak More, Hazaribagh · Pay at shop</p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-teal">Ordered products</p>
                  <div className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-100">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <div>
                          <p className="font-bold text-navy">{item.productName}</p>
                          <p className="mt-1 text-xs text-slate-400">{item.brand || "Brand not specified"} · {item.model || "No model"} · Qty {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-navy">{formatCurrency(item.lineTotal)}</p>
                          <p className="mt-1 text-xs text-slate-400">{formatCurrency(item.unitPrice)} each</p>
                        </div>
                      </div>
                    ))}
                    <div className="flex justify-between bg-slate-50 p-4 font-extrabold text-navy">
                      <span>Order total</span><span>{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100 p-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <label className="flex-1">
                    <span className="form-label">Status update note (optional)</span>
                    <input value={notes[order.id] ?? ""} onChange={(event) => setNotes((current) => ({ ...current, [order.id]: event.target.value }))} className="form-field" placeholder="Stock check, pickup timing or owner note" />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {available.map((status) => (
                      <AdminButton key={status} disabled={busyId === order.id} variant={status === "cancelled" ? "danger" : "primary"} onClick={() => updateStatus(order, status)}>
                        {status === "ready_for_pickup" ? <PackageCheck className="h-4 w-4" /> : status === "confirmed" || status === "picked_up" ? <CheckCircle2 className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}
                        {statusLabels[status]}
                      </AdminButton>
                    ))}
                  </div>
                </div>
                {order.history.length ? (
                  <details className="mt-5">
                    <summary className="cursor-pointer text-xs font-bold text-slate-500">Order status history ({order.history.length})</summary>
                    <div className="mt-3 space-y-2">
                      {order.history.map((entry) => (
                        <p key={entry.id} className="text-xs text-slate-500">
                          {formatDate(entry.createdAt)} · {entry.previousStatus ? statusLabels[entry.previousStatus] : "Order created"} → {statusLabels[entry.nextStatus]} · {entry.changedBy}{entry.note ? ` · ${entry.note}` : ""}
                        </p>
                      ))}
                    </div>
                  </details>
                ) : null}
              </div>
            </AdminCard>
          );
        })}
        {!filteredOrders.length ? <EmptyAdminState title="No orders in this view." description="New customer pickup orders will appear here after they prepare the order and continue to WhatsApp." /> : null}
      </div>
    </div>
  );
}
