import type { Product, StockStatus } from "@/lib/types";

export function formatCurrency(value: number | null) {
  if (value === null) return "Price on enquiry";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}

export function stockLabel(status: StockStatus) {
  return {
    available: "Available",
    out_of_stock: "Out of stock",
    enquire: "Enquire for availability",
    discontinued: "Discontinued"
  }[status];
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function getWhatsAppUrl(phone: string, message: string) {
  const normalized = phone.replace(/\D/g, "");
  return `https://wa.me/${normalized.startsWith("91") ? normalized : `91${normalized}`}?text=${encodeURIComponent(message)}`;
}

export function productEnquiryMessage(product: Product, productUrl: string) {
  return [
    "Hello Sandeep Sanitary,",
    "",
    "I am interested in the following product:",
    `Product: ${product.name}`,
    `Brand: ${product.brand || "Not specified"}`,
    `Model: ${product.model || "Not specified"}`,
    `Price: ${formatCurrency(product.discountedPrice ?? product.price)}`,
    `Product link: ${productUrl}`,
    "",
    "Please share availability and price details."
  ].join("\n");
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

export function absoluteUrl(path: string, base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000") {
  const deploymentUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : base;
  return new URL(path, deploymentUrl).toString();
}
