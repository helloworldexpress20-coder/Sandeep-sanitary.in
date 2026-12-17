"use client";

export type CartEntry = {
  slug: string;
  quantity: number;
};

const cartKey = "sandeep-store-pickup-cart";
const updateEvent = "sandeep-cart-update";

function notifyCartChanged() {
  window.dispatchEvent(new CustomEvent(updateEvent));
}

export function readCart(): CartEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const entries = JSON.parse(localStorage.getItem(cartKey) ?? "[]") as CartEntry[];
    return entries.filter((entry) => typeof entry.slug === "string" && Number.isInteger(entry.quantity) && entry.quantity > 0);
  } catch {
    return [];
  }
}

export function addToCart(slug: string, quantity = 1) {
  const entries = readCart();
  const existing = entries.find((entry) => entry.slug === slug);
  if (existing) existing.quantity = Math.min(25, existing.quantity + quantity);
  else entries.push({ slug, quantity: Math.min(25, Math.max(1, quantity)) });
  localStorage.setItem(cartKey, JSON.stringify(entries));
  notifyCartChanged();
}

export function updateCartQuantity(slug: string, quantity: number) {
  const entries = readCart()
    .map((entry) => entry.slug === slug ? { ...entry, quantity: Math.min(25, Math.max(0, quantity)) } : entry)
    .filter((entry) => entry.quantity > 0);
  localStorage.setItem(cartKey, JSON.stringify(entries));
  notifyCartChanged();
}

export function removeFromCart(slug: string) {
  const entries = readCart().filter((entry) => entry.slug !== slug);
  localStorage.setItem(cartKey, JSON.stringify(entries));
  notifyCartChanged();
}

export function clearCart() {
  localStorage.removeItem(cartKey);
  notifyCartChanged();
}

export function cartQuantityCount(entries = readCart()) {
  return entries.reduce((count, entry) => count + entry.quantity, 0);
}

export function subscribeToCart(callback: () => void) {
  window.addEventListener(updateEvent, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(updateEvent, callback);
    window.removeEventListener("storage", callback);
  };
}
