import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-5 text-white">
      <div className="max-w-xl text-center">
        <SearchX className="mx-auto mb-7 h-16 w-16 text-teal-bright" />
        <p className="eyebrow justify-center text-teal-bright">Page not found</p>
        <h1 className="display-title mt-5 text-5xl sm:text-7xl">Let’s get you back to the showroom.</h1>
        <p className="mx-auto mt-5 max-w-lg text-white/70">The page you requested is unavailable or has moved.</p>
        <Link href="/" className="button-primary mt-8">
          <ArrowLeft className="h-4 w-4" /> Return home
        </Link>
      </div>
    </main>
  );
}
