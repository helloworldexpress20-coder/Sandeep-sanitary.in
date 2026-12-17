import fs from "node:fs";
import path from "node:path";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function hueFor(value: string) {
  let hash = 0;
  for (const character of value) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash % 360;
}

function productIllustration(name: string) {
  const value = name.toLowerCase();
  if (/basin|sink/.test(value)) {
    return `<ellipse cx="450" cy="350" rx="180" ry="52" fill="#ffffff" stroke="#0b1f3a" stroke-width="18"/><path d="M295 350v76c0 62 52 112 116 112h78c64 0 116-50 116-112v-76" fill="#dcefed" stroke="#0b1f3a" stroke-width="16"/><path d="M450 255v54m-42-8c0-23 19-42 42-42s42 19 42 42" fill="none" stroke="#0f766e" stroke-width="16" stroke-linecap="round"/>`;
  }
  if (/toilet|commode|urinal/.test(value)) {
    return `<path d="M300 270h300v106c0 92-74 166-166 166h-24c-61 0-110-49-110-110V270Z" fill="#fff" stroke="#0b1f3a" stroke-width="18"/><path d="M338 275v-84h224v84" fill="#dcefed" stroke="#0b1f3a" stroke-width="18"/><path d="M390 542v48m130-48v48" stroke="#0f766e" stroke-width="18" stroke-linecap="round"/>`;
  }
  if (/tap|cock|mixer|valve|faucet/.test(value)) {
    return `<path d="M300 430V320c0-75 61-136 136-136h68c50 0 90 40 90 90v10" fill="none" stroke="#0b1f3a" stroke-width="30" stroke-linecap="round"/><path d="M500 278h155" stroke="#0f766e" stroke-width="28" stroke-linecap="round"/><path d="M626 306c-18 25-29 41-29 57a31 31 0 0 0 62 0c0-16-13-37-33-57Z" fill="#2dd4bf"/><circle cx="300" cy="432" r="50" fill="#dcefed" stroke="#0b1f3a" stroke-width="16"/>`;
  }
  if (/shower/.test(value)) {
    return `<path d="M300 460V300c0-66 54-120 120-120h120" fill="none" stroke="#0b1f3a" stroke-width="28" stroke-linecap="round"/><path d="M520 180v95" stroke="#0f766e" stroke-width="22" stroke-linecap="round"/><path d="M466 286h112" stroke="#0b1f3a" stroke-width="25" stroke-linecap="round"/><g fill="#2dd4bf"><circle cx="485" cy="328" r="9"/><circle cx="520" cy="338" r="9"/><circle cx="555" cy="328" r="9"/><circle cx="500" cy="367" r="9"/><circle cx="540" cy="367" r="9"/></g>`;
  }
  if (/pipe|coupler|elbow|tee|socket|connector|bend/.test(value)) {
    return `<path d="M280 300h220a120 120 0 0 1 120 120v70" fill="none" stroke="#54859a" stroke-width="74" stroke-linecap="round"/><path d="M280 300h220a120 120 0 0 1 120 120v70" fill="none" stroke="#dcefed" stroke-width="38" stroke-linecap="round"/><path d="M310 263v74m148-74v74m148 51h74" stroke="#0b1f3a" stroke-width="12"/>`;
  }
  if (/tank|storage/.test(value)) {
    return `<path d="M330 250c0-50 38-88 88-88h64c50 0 88 38 88 88v230c0 54-40 94-94 94h-52c-54 0-94-40-94-94V250Z" fill="#2d8491" stroke="#0b1f3a" stroke-width="18"/><path d="M350 300h200m-200 58h200m-200 58h200m-200 58h200" stroke="#8fd5d3" stroke-width="14" stroke-linecap="round"/><circle cx="450" cy="218" r="30" fill="#dff7f5" stroke="#0b1f3a" stroke-width="12"/>`;
  }
  if (/paint|primer|putty|brush|roller/.test(value)) {
    return `<rect x="310" y="260" width="230" height="260" rx="34" fill="#0b1f3a"/><rect x="340" y="215" width="170" height="64" rx="28" fill="#2dd4bf"/><path d="M354 354h140m-140 48h105" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M610 255v200m-42-4h84m-72 0v62m60-62v62" stroke="#0f766e" stroke-width="20" stroke-linecap="round"/>`;
  }
  if (/light|led|bulb|lamp/.test(value)) {
    return `<path d="M450 185a150 150 0 0 0-94 267c29 22 46 50 51 84h86c5-34 22-62 51-84a150 150 0 0 0-94-267Z" fill="#f8e8a8" stroke="#0b1f3a" stroke-width="18"/><path d="M408 550h84m-74 35h64m-54 32h44" stroke="#0f766e" stroke-width="16" stroke-linecap="round"/><path d="M450 130v-38m-180 220h-42m444 0h-42m-308-131-28-28m336 28 28-28" stroke="#d4a72c" stroke-width="16" stroke-linecap="round"/>`;
  }
  return `<rect x="275" y="270" width="350" height="220" rx="42" fill="#dcefed" stroke="#0b1f3a" stroke-width="18"/><circle cx="360" cy="380" r="37" fill="#2dd4bf"/><circle cx="450" cy="380" r="37" fill="#ffffff" stroke="#0f766e" stroke-width="10"/><circle cx="540" cy="380" r="37" fill="#92a8b7"/>`;
}

function renderPlaceholder(folder: "products" | "categories", slug: string, label: string, kind: "product" | "category") {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const color = hueFor(`${kind}-${slug}`);
  const title = escapeXml(label.slice(0, 48));
  return {
    filename: `${safeSlug || kind}.svg`,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="720" viewBox="0 0 900 720"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="hsl(${color} 36% 95%)"/><stop offset="1" stop-color="hsl(${(color + 34) % 360} 38% 88%)"/></linearGradient></defs><rect width="900" height="720" fill="url(#bg)"/><circle cx="730" cy="130" r="150" fill="hsl(${color} 35% 84%)" opacity=".6"/><rect x="110" y="90" width="680" height="540" rx="44" fill="#fff" opacity=".88"/><g>${productIllustration(label)}</g><text x="450" y="590" text-anchor="middle" fill="#0f766e" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="3">PRODUCT PHOTO COMING SOON</text><text x="450" y="625" text-anchor="middle" fill="#0b1f3a" font-family="Arial,sans-serif" font-size="25" font-weight="700">${title}</text></svg>`
  };
}

function writePlaceholder(folder: "products" | "categories", slug: string, label: string, kind: "product" | "category") {
  const placeholder = renderPlaceholder(folder, slug, label, kind);
  if (!process.env.VERCEL) {
    const directory = path.join(process.cwd(), "public", "images", folder);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, placeholder.filename), placeholder.svg);
  }
  return `/api/catalog-placeholder/${folder}/${slug.replace(/[^a-z0-9-]/gi, "-").toLowerCase()}.svg`;
}

export function createProductPlaceholder(slug: string, name: string) {
  return writePlaceholder("products", slug, name, "product");
}

export function createCategoryPlaceholder(slug: string, name: string) {
  return writePlaceholder("categories", slug, name, "category");
}

export function renderProductPlaceholder(slug: string, name: string) {
  return renderPlaceholder("products", slug, name, "product").svg;
}

export function renderCategoryPlaceholder(slug: string, name: string) {
  return renderPlaceholder("categories", slug, name, "category").svg;
}
