import { createClient, type Client, type InArgs, type ResultSet, type Transaction } from "@libsql/client";
import fs from "node:fs/promises";
import path from "node:path";
import seedCatalogData from "../../data/seed-catalog.json";

type SeedCategory = {
  id: number;
  slug: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  image: string;
  parentId: number | null;
  sortOrder: number;
  isSample: number;
};

type SeedProduct = {
  id: number;
  slug: string;
  name: string;
  nameHi: string;
  brand: string;
  model: string;
  categoryId: number;
  description: string;
  descriptionHi: string;
  specifications: Record<string, string>;
  sizes: string[];
  colors: string[];
  price: number | null;
  discountedPrice: number | null;
  stockStatus: string;
  featured: number;
  isSample: number;
  createdAt: string;
  updatedAt: string;
  images: Array<{ url: string; alt: string; sortOrder: number }>;
};

type SeedData = {
  settings: Record<string, unknown>;
  categories: SeedCategory[];
  products: SeedProduct[];
  galleryItems: Array<Record<string, unknown>>;
  brands: Array<Record<string, unknown>>;
  projects: Array<Record<string, unknown>>;
  reviews: Array<Record<string, unknown>>;
};

export type RemoteExecutor = {
  get<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args?: unknown[]): Promise<T | undefined>;
  all<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args?: unknown[]): Promise<T[]>;
  run(sql: string, args?: unknown[]): Promise<{ changes: number; lastInsertRowid: number }>;
};

const globalTurso = globalThis as unknown as {
  sandeepTursoClient?: Client;
  sandeepTursoReady?: Promise<void>;
};

function getClient() {
  if (globalTurso.sandeepTursoClient) return globalTurso.sandeepTursoClient;
  const url = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  if (!url || (!authToken && !url.startsWith("file:"))) {
    throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to use the Vercel database.");
  }
  globalTurso.sandeepTursoClient = createClient({ url, authToken });
  return globalTurso.sandeepTursoClient;
}

function statement(sql: string, args: unknown[] = []) {
  return { sql, args: args as InArgs };
}

function executorFor(transaction: Transaction): RemoteExecutor {
  return {
    async get<T extends Record<string, unknown>>(sql: string, args: unknown[] = []) {
      const result = await transaction.execute(statement(sql, args));
      return result.rows[0] as unknown as T | undefined;
    },
    async all<T extends Record<string, unknown>>(sql: string, args: unknown[] = []) {
      const result = await transaction.execute(statement(sql, args));
      return result.rows as unknown as T[];
    },
    async run(sql: string, args: unknown[] = []) {
      const result = await transaction.execute(statement(sql, args));
      return {
        changes: Number(result.rowsAffected),
        lastInsertRowid: Number(result.lastInsertRowid ?? 0)
      };
    }
  };
}

async function seedCatalog(client: Client) {
  const seed = seedCatalogData as unknown as SeedData;
  const statements: Array<{ sql: string; args: InArgs }> = [];

  for (const [key, value] of Object.entries(seed.settings)) {
    statements.push(statement("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", [key, JSON.stringify(value)]));
  }
  for (const category of seed.categories) {
    statements.push(statement(`
      INSERT OR IGNORE INTO categories
        (id, slug, name, name_hi, description, description_hi, image, parent_id, sort_order, is_sample)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      category.id, category.slug, category.name, category.nameHi ?? "", category.description,
      category.descriptionHi ?? "", category.image, category.parentId, category.sortOrder,
      category.isSample ? 1 : 0
    ]));
  }
  for (const product of seed.products) {
    statements.push(statement(`
      INSERT OR IGNORE INTO products
        (id, slug, name, name_hi, brand, model, category_id, description, description_hi, specifications,
         sizes, colors, price, discounted_price, stock_status, featured, is_sample, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      product.id, product.slug, product.name, product.nameHi ?? "", product.brand, product.model,
      product.categoryId, product.description, product.descriptionHi ?? "", JSON.stringify(product.specifications),
      JSON.stringify(product.sizes), JSON.stringify(product.colors), product.price, product.discountedPrice,
      product.stockStatus, product.featured ? 1 : 0, product.isSample ? 1 : 0, product.createdAt, product.updatedAt
    ]));
    for (const image of product.images) {
      statements.push(statement(`
        INSERT INTO product_images (product_id, url, alt, sort_order)
        SELECT ?, ?, ?, ?
        WHERE NOT EXISTS (
          SELECT 1 FROM product_images WHERE product_id = ? AND url = ?
        )
      `, [product.id, image.url, image.alt, image.sortOrder, product.id, image.url]));
    }
  }
  for (const item of seed.galleryItems) {
    statements.push(statement(`
      INSERT INTO gallery_items (category, title, caption, image_url, sort_order, is_sample, created_at)
      SELECT ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM gallery_items WHERE title = ? AND image_url = ?)
    `, [
      item.category, item.title, item.caption, item.imageUrl, item.sortOrder, item.isSample ? 1 : 0,
      item.createdAt, item.title, item.imageUrl
    ]));
  }
  for (const brand of seed.brands) {
    statements.push(statement("INSERT OR IGNORE INTO brands (name, description, is_verified) VALUES (?, ?, ?)", [
      brand.name, brand.description, brand.isVerified ? 1 : 0
    ]));
  }
  for (const project of seed.projects) {
    statements.push(statement(`
      INSERT OR IGNORE INTO projects
        (slug, title, category, location, description, image_url, before_image_url, after_image_url, products_used, status, is_sample, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      project.slug, project.title, project.category, project.location, project.description, project.imageUrl,
      project.beforeImageUrl, project.afterImageUrl, JSON.stringify(project.productsUsed), project.status,
      project.isSample ? 1 : 0, project.createdAt
    ]));
  }
  for (const review of seed.reviews) {
    statements.push(statement(`
      INSERT INTO reviews (customer_name, rating, content, image_url, product_slug, verified_purchase, status, created_at)
      SELECT ?, ?, ?, ?, ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM reviews WHERE customer_name = ? AND content = ?)
    `, [
      review.customerName, review.rating, review.content, review.imageUrl, review.productSlug,
      review.verifiedPurchase ? 1 : 0, review.status, review.createdAt, review.customerName, review.content
    ]));
  }

  await client.batch(statements, "write");
}

export async function ensureTursoDatabase() {
  if (globalTurso.sandeepTursoReady) return globalTurso.sandeepTursoReady;
  const client = getClient();
  globalTurso.sandeepTursoReady = (async () => {
    const schema = await fs.readFile(path.join(process.cwd(), "data", "turso-schema.sql"), "utf8");
    await client.executeMultiple(schema);
    const result = await client.execute("SELECT COUNT(*) AS count FROM categories");
    const count = Number(result.rows[0]?.count ?? 0);
    if (count === 0) await seedCatalog(client);
  })();
  try {
    await globalTurso.sandeepTursoReady;
  } catch (error) {
    globalTurso.sandeepTursoReady = undefined;
    throw error;
  }
}

export async function tursoGet<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args: unknown[] = []) {
  await ensureTursoDatabase();
  const result = await getClient().execute(statement(sql, args));
  return result.rows[0] as unknown as T | undefined;
}

export async function tursoAll<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args: unknown[] = []) {
  await ensureTursoDatabase();
  const result = await getClient().execute(statement(sql, args));
  return result.rows as unknown as T[];
}

export async function tursoRun(sql: string, args: unknown[] = []) {
  await ensureTursoDatabase();
  const result = await getClient().execute(statement(sql, args));
  return { changes: Number(result.rowsAffected), lastInsertRowid: Number(result.lastInsertRowid ?? 0) };
}

export async function tursoTransaction<T>(callback: (transaction: RemoteExecutor) => Promise<T>) {
  await ensureTursoDatabase();
  const transaction = await getClient().transaction("write");
  try {
    const result = await callback(executorFor(transaction));
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export type { ResultSet };
