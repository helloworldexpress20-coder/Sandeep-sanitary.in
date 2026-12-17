import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";

const requiredFiles = [
  "src/app/layout.tsx",
  "src/app/sitemap.ts",
  "src/app/robots.ts",
  "src/app/(site)/page.tsx",
  "src/app/(site)/products/page.tsx",
  "src/app/(site)/price-guide/page.tsx",
  "src/app/(site)/contact/page.tsx",
  "src/app/admin/(dashboard)/page.tsx"
];

const requiredTokens = [
  ["src/app/layout.tsx", "LocalBusiness"],
  ["src/components/hero.tsx", "Transform Your Home"],
  ["src/lib/db.ts", "8825388810"],
  ["src/app/(site)/price-guide/page.tsx", "Buying tutorials"],
  ["src/lib/db.ts", "CREATE TABLE IF NOT EXISTS products"]
];

for (const file of requiredFiles) {
  await access(file, constants.R_OK);
}

for (const [file, token] of requiredTokens) {
  const contents = await readFile(file, "utf8");
  if (!contents.includes(token)) {
    throw new Error(`${file} is missing required audit token: ${token}`);
  }
}

console.log("Site audit passed: core routes, local business schema, contact data and persistent product storage are present.");
