"use client";

import { useEffect, useState } from "react";
import { Mail, Phone, Users } from "lucide-react";
import type { CustomerRecord } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AdminCard, AdminPageHeader, EmptyAdminState } from "@/components/admin/admin-ui";

export function AdminCustomers() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((response) => response.json())
      .then((payload) => setCustomers(payload.customers ?? []));
  }, []);

  return (
    <div>
      <AdminPageHeader eyebrow="Customer management" title="Customers" description="Customer records are created from store pickup orders and can be used to follow up by phone, WhatsApp or email." />
      {customers.length ? (
        <AdminCard className="mt-8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-slate-50 text-xs font-extrabold uppercase tracking-[0.12em] text-slate-400">
                <tr><th className="p-4">Customer</th><th className="p-4">Contact</th><th className="p-4">Orders</th><th className="p-4">Picked-up sales</th><th className="p-4">Last order</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50">
                    <td className="p-4"><p className="font-bold text-navy">{customer.name}</p><p className="mt-1 text-xs text-slate-400">Customer #{customer.id}</p></td>
                    <td className="p-4">
                      <a href={`tel:${customer.phone}`} className="flex items-center gap-2 text-sm text-slate-600 hover:text-teal"><Phone className="h-3.5 w-3.5" /> {customer.phone}</a>
                      {customer.email ? <a href={`mailto:${customer.email}`} className="mt-1 flex items-center gap-2 text-xs text-slate-400 hover:text-teal"><Mail className="h-3.5 w-3.5" /> {customer.email}</a> : null}
                    </td>
                    <td className="p-4 text-sm font-bold text-navy">{customer.orderCount}</td>
                    <td className="p-4 text-sm font-bold text-navy">{formatCurrency(customer.totalSpent)}</td>
                    <td className="p-4 text-sm text-slate-500">{customer.lastOrderAt ? formatDate(customer.lastOrderAt) : "No orders"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      ) : (
        <div className="mt-8">
          <EmptyAdminState title="Customer records appear with orders." description="The site stores the name, mobile number and optional email customers enter when preparing a store pickup order." />
        </div>
      )}
      <AdminCard className="mt-6 flex gap-4 p-5">
        <Users className="h-5 w-5 shrink-0 text-teal" />
        <p className="text-sm leading-6 text-slate-600">Picked-up sales count only orders marked <strong className="text-navy">Picked Up</strong>. Pending and cancelled order values are excluded.</p>
      </AdminCard>
    </div>
  );
}
