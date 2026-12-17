import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/*": ["./data/seed-catalog.json", "./data/turso-schema.sql"]
  },
  outputFileTracingExcludes: {
    "/*": ["./data/*.db", "./data/*.db-*"]
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "**.public.blob.vercel-storage.com" }]
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"]
  }
};

export default nextConfig;
