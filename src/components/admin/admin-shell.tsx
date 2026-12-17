"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Boxes,
  Camera,
  FolderKanban,
  GalleryVerticalEnd,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareText,
  ShoppingBasket,
  Settings,
  Shapes,
  Users,
  Tag,
  X
} from "lucide-react";
import { useState } from "react";

const links = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/orders", "Orders", ShoppingBasket],
  ["/admin/customers", "Customers", Users],
  ["/admin/products", "Products", Boxes],
  ["/admin/categories", "Categories", Shapes],
  ["/admin/brands", "Brands", Tag],
  ["/admin/gallery", "Gallery", GalleryVerticalEnd],
  ["/admin/projects", "Customer Projects", FolderKanban],
  ["/admin/enquiries", "Enquiries", Mail],
  ["/admin/reviews", "Reviews", MessageSquareText],
  ["/admin/settings", "Website Settings", Settings]
];

export function AdminShell({ children, username }: { children: React.ReactNode; username: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="admin-shell lg:grid lg:grid-cols-[260px_1fr]">
      <aside className={`admin-sidebar fixed inset-y-0 left-0 z-50 w-[260px] transition-transform lg:static lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-full flex-col p-5">
          <Link href="/" className="rounded-2xl bg-white p-2">
            <Image src="/logo.svg" alt="Sandeep Sanitary admin" width={220} height={64} className="h-12 w-auto" />
          </Link>
          <div className="mt-7 flex-1 space-y-1">
            {links.map(([href, label, Icon]) => {
              const NavIcon = Icon as typeof LayoutDashboard;
              const active = href === "/admin" ? pathname === href : pathname.startsWith(String(href));
              return (
                <Link key={String(href)} href={String(href)} onClick={() => setMenuOpen(false)} className={`admin-nav-link ${active ? "active" : ""}`}>
                  <NavIcon className="h-4 w-4" /> {String(label)}
                </Link>
              );
            })}
          </div>
          <div className="rounded-2xl bg-white/7 p-4">
            <p className="text-xs text-white/45">Signed in as</p>
            <p className="mt-1 font-bold text-white">{username}</p>
            <button type="button" onClick={logout} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/15">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </aside>
      {menuOpen ? <button type="button" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-40 bg-navy/55 lg:hidden" /> : null}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-[74px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur-xl lg:px-8">
          <button type="button" onClick={() => setMenuOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl bg-navy text-white lg:hidden">
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal">Sandeep Sanitary</p>
            <p className="mt-1 font-display text-lg font-bold text-navy">Owner Dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 sm:flex"><BarChart3 className="h-3.5 w-3.5 text-teal" /> Local analytics not configured</span>
            <Link href="/" target="_blank" className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold text-navy hover:border-teal">View website</Link>
          </div>
        </header>
        <div className="p-5 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
