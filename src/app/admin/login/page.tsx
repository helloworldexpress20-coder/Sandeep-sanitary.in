"use client";
import Link from "next/link";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: form.get("username"), password: form.get("password") })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Login failed.");
      router.push("/admin");
      router.refresh();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Login failed.");
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy p-5 text-white">
      <div className="grid-lines absolute inset-0 opacity-50" />
      <div className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-teal/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mx-auto block w-fit rounded-2xl bg-white p-2"><Image src="/logo.svg" alt="Sandeep Sanitary" width={220} height={64} className="h-14 w-auto" /></Link>
        <div className="mt-7 rounded-[2rem] border border-white/10 bg-white/8 p-7 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-teal-bright text-navy"><ShieldCheck className="h-5 w-5" /></span>
            <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-bright">Secure area</p><h1 className="mt-1 font-display text-2xl font-bold">Owner login</h1></div>
          </div>
          <form onSubmit={submit} className="mt-7 space-y-5">
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-white/65">Owner email</span>
              <span className="relative block">
                <UserRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                <input name="username" type="email" required autoComplete="username" className="w-full rounded-2xl border border-white/15 bg-white/8 py-3.5 pl-11 pr-4 text-white outline-none transition focus:border-teal-bright" placeholder="sandeepkr93276@gmail.com" />
              </span>
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-bold text-white/65">Password</span>
              <span className="relative block">
                <LockKeyhole className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
                <input name="password" required autoComplete="current-password" type={showPassword ? "text" : "password"} className="w-full rounded-2xl border border-white/15 bg-white/8 py-3.5 pl-11 pr-12 text-white outline-none transition focus:border-teal-bright" placeholder="Admin password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </span>
            </label>
            {error ? <p className="rounded-xl border border-rose-300/25 bg-rose-400/12 p-3 text-sm text-rose-100">{error}</p> : null}
            <button disabled={loading} className="button-primary w-full">{loading ? "Signing in..." : "Sign in securely"}</button>
          </form>
          <p className="mt-5 text-center text-xs leading-5 text-white/42">Authentication is protected with an HTTP-only session cookie. Configure strong credentials in server environment variables before production.</p>
        </div>
      </div>
    </main>
  );
}
