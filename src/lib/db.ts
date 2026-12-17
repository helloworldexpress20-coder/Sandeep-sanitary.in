import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import type {
  Category,
  CustomerRecord,
  Enquiry,
  GalleryItem,
  OrderHistoryEntry,
  OrderItem,
  Product,
  ProductImage,
  Project,
  Review,
  StorePickupOrder,
  Settings
} from "@/lib/types";
import { createCategoryPlaceholder, createProductPlaceholder } from "@/lib/catalog-placeholders";
import { ensureTursoDatabase, tursoAll, tursoGet, tursoRun, tursoTransaction } from "@/lib/turso-store";

const dataDirectory = path.join(process.cwd(), "data");
const uploadDirectory = path.join(process.cwd(), "public", "uploads");
export const isRemoteDatabase = Boolean(process.env.TURSO_DATABASE_URL);
if (!isRemoteDatabase && !process.env.VERCEL) {
  fs.mkdirSync(dataDirectory, { recursive: true });
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const globalDatabase = globalThis as unknown as { sandeepDatabase?: Database.Database };

function createDatabase() {
  const database = new Database(process.env.SQLITE_DB_PATH || path.join(dataDirectory, "sandeep-sanitary.db"));
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      name_hi TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      description_hi TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_sample INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      is_verified INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      name_hi TEXT NOT NULL DEFAULT '',
      brand TEXT NOT NULL DEFAULT '',
      model TEXT NOT NULL DEFAULT '',
      category_id INTEGER NOT NULL REFERENCES categories(id),
      description TEXT NOT NULL DEFAULT '',
      description_hi TEXT NOT NULL DEFAULT '',
      specifications TEXT NOT NULL DEFAULT '{}',
      sizes TEXT NOT NULL DEFAULT '[]',
      colors TEXT NOT NULL DEFAULT '[]',
      price INTEGER,
      discounted_price INTEGER,
      stock_status TEXT NOT NULL DEFAULT 'enquire',
      featured INTEGER NOT NULL DEFAULT 0,
      is_sample INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS product_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      url TEXT NOT NULL,
      alt TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      caption TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_sample INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      before_image_url TEXT NOT NULL DEFAULT '',
      after_image_url TEXT NOT NULL DEFAULT '',
      products_used TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'draft',
      is_sample INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
      content TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      product_slug TEXT NOT NULL DEFAULT '',
      verified_purchase INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      product_interest TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL REFERENCES customers(id),
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT NOT NULL DEFAULT '',
      subtotal INTEGER NOT NULL CHECK(subtotal >= 0),
      total INTEGER NOT NULL CHECK(total >= 0),
      status TEXT NOT NULL DEFAULT 'pending_confirmation'
        CHECK(status IN ('pending_confirmation', 'confirmed', 'preparing', 'ready_for_pickup', 'picked_up', 'cancelled')),
      order_type TEXT NOT NULL DEFAULT 'store_pickup' CHECK(order_type = 'store_pickup'),
      payment_method TEXT NOT NULL DEFAULT 'pay_at_shop' CHECK(payment_method = 'pay_at_shop'),
      customer_note TEXT NOT NULL DEFAULT '',
      whatsapp_opened_at TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_slug TEXT NOT NULL,
      product_name TEXT NOT NULL,
      model TEXT NOT NULL DEFAULT '',
      brand TEXT NOT NULL DEFAULT '',
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      unit_price INTEGER NOT NULL CHECK(unit_price >= 0),
      line_total INTEGER NOT NULL CHECK(line_total >= 0)
    );
    CREATE TABLE IF NOT EXISTS order_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      previous_status TEXT,
      next_status TEXT NOT NULL,
      note TEXT NOT NULL DEFAULT '',
      changed_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
  `);
  ensureColumn(database, "reviews", "product_slug", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(database, "categories", "name_hi", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(database, "categories", "description_hi", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(database, "products", "name_hi", "TEXT NOT NULL DEFAULT ''");
  ensureColumn(database, "products", "description_hi", "TEXT NOT NULL DEFAULT ''");
  seedDatabase(database);
  migrateRequestedCategories(database);
  migrateUniqueCatalogImages(database);
  return database;
}

function ensureColumn(database: Database.Database, table: string, column: string, definition: string) {
  const columns = database.pragma(`table_info(${table})`) as { name: string }[];
  if (!columns.some((entry) => entry.name === column)) {
    database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

const defaultSettings: Settings = {
  businessName: "Sandeep Sanitary",
  tagline: "Your Trusted Destination for Sanitary, Plumbing & Home Improvement Products.",
  taglineHi: "सैनिटरी, प्लंबिंग और घर सुधार उत्पादों के लिए आपका भरोसेमंद स्टोर।",
  heroHeadline: "Transform Your Home with Quality Sanitary Products.",
  heroHeadlineHi: "गुणवत्तापूर्ण सैनिटरी उत्पादों से घर को बेहतर बनाएं।",
  heroSubtitle:
    "Discover premium sanitaryware, bathroom fittings, plumbing solutions, paints and home improvement products at Sandeep Sanitary.",
  heroSubtitleHi: "सैनिटरीवेयर, बाथरूम फिटिंग, प्लंबिंग, पेंट और घर सुधार के उत्पाद — Sandeep Sanitary, Ichak More, Hazaribagh में।",
  heroBannerImage: "/images/hero-showroom.jpg",
  offerEnabled: false,
  offerTitle: "Ask about current in-store offers.",
  offerTitleHi: "दुकान में उपलब्ध ऑफ़र के बारे में पूछें।",
  offerBody: "Contact Sandeep Sanitary for current offers and verified product pricing.",
  offerBodyHi: "मौजूदा ऑफ़र और कीमत की पुष्टि के लिए Sandeep Sanitary से संपर्क करें।",
  offerLink: "/contact",
  phone: "8825388810",
  secondaryPhone: "",
  whatsapp: "8825388810",
  email: "sandeepkr93276@gmail.com",
  address: "Ichak More, Hazaribagh, Jharkhand, India, opposite Shiv Mandir.",
  landmark: "Opposite Shiv Mandir, Ichak More",
  mapsUrl: "https://maps.app.goo.gl/5WtDHxT3Xc1kMssj7?g_st=ac",
  openingHours: "8:00 AM – 9:00 PM",
  weeklyClosingDay: "Not specified",
  metaTitle: "Sandeep Sanitary | Sanitaryware & Plumbing Shop in Hazaribagh",
  metaDescription:
    "Shop sanitaryware, bathroom fittings, plumbing materials, paints, lighting and home improvement products at Sandeep Sanitary, Ichak More, Hazaribagh.",
  aboutTitle: "Your Trusted Local Sanitary & Home Improvement Store.",
  aboutTitleHi: "सैनिटरी और घर सुधार के लिए आपका भरोसेमंद स्थानीय स्टोर।",
  aboutBody:
    "Sandeep Sanitary serves customers looking for sanitaryware, plumbing materials, bathroom fittings, paints and related home improvement products from a convenient local store at Ichak More, Hazaribagh.",
  aboutBodyHi: "Sandeep Sanitary, Ichak More, Hazaribagh में सैनिटरीवेयर, प्लंबिंग सामग्री, बाथरूम फिटिंग, पेंट और घर सुधार उत्पादों के लिए आपका स्थानीय स्टोर है।",
  showSampleDataNotice: true
};

function seedDatabase(database: Database.Database) {
  const insertSetting = database.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  Object.entries(defaultSettings).forEach(([key, value]) => insertSetting.run(key, JSON.stringify(value)));

  const categoryCount = database.prepare("SELECT COUNT(*) AS count FROM categories").get() as { count: number };
  if (categoryCount.count === 0) {
    const insertCategory = database.prepare(
      "INSERT INTO categories (slug, name, description, image, parent_id, sort_order, is_sample) VALUES (?, ?, ?, ?, ?, ?, 1)"
    );
    const roots = [
      ["sanitaryware", "Sanitaryware", "Toilets, basins, sinks, urinals and bathroom essentials.", "/images/placeholders/sanitaryware.svg"],
      ["bathroom-fittings", "Bathroom Fittings", "Taps, showers, health faucets and coordinated accessories.", "/images/placeholders/fittings.svg"],
      ["plumbing-materials", "Plumbing Materials", "Pipes, fittings, valves and dependable plumbing essentials.", "/images/placeholders/plumbing.svg"],
      ["water-storage", "Water Storage", "Tanks, connectors, fittings and storage accessories.", "/images/placeholders/water-tank.svg"],
      ["paints", "Paints & Painting Materials", "Interior, exterior, primers, finishes and painting tools.", "/images/placeholders/paint.svg"],
      ["electrical-lighting", "Electrical & Lighting", "LED lighting, switches, fans and electrical accessories.", "/images/placeholders/lighting.svg"],
      ["home-improvement", "Home Improvement & Hardware", "Practical hardware and related home improvement products.", "/images/placeholders/hardware.svg"]
    ] as const;
    const rootIds = new Map<string, number>();
    roots.forEach(([slug, name, description, image], index) => {
      const result = insertCategory.run(slug, name, description, image, null, index);
      rootIds.set(slug, Number(result.lastInsertRowid));
    });

    const children: Record<string, string[]> = {
      sanitaryware: [
        "Wash Basins", "Pedestal Wash Basins", "Wall Hung Basins", "Western Toilets", "Indian Toilets",
        "One-Piece Toilets", "Two-Piece Toilets", "Wall Hung Toilets", "Floor Mounted Toilets", "Urinals",
        "Bathroom Sinks", "Bathtubs", "Bathroom Cabinets", "Bathroom Mirrors", "Bathroom Accessories",
        "Flush Tanks", "Toilet Seats", "Cisterns"
      ],
      "bathroom-fittings": [
        "Bathroom Taps", "Pillar Cocks", "Bib Cocks", "Mixer Taps", "Basin Mixers", "Wall Mixers",
        "Shower Mixers", "Shower Sets", "Overhead Showers", "Hand Showers", "Shower Arms", "Health Faucets",
        "Angle Valves", "Stop Cocks", "Towel Rods", "Soap Dispensers", "Robe Hooks", "Floor Drains",
        "Waste Couplings", "Bathroom Accessories Sets"
      ],
      "plumbing-materials": [
        "PVC Pipes", "CPVC Pipes", "UPVC Pipes", "SWR Pipes", "Water Supply Pipes", "Pipe Fittings",
        "Pipe Elbows", "Pipe Tees", "Pipe Bends", "Reducers", "Sockets", "Pipe Connectors", "Couplers",
        "Valves", "Water Connectors", "Pipe Clamps", "Plumbing Adhesives", "Plumbing Tools"
      ],
      "water-storage": ["Water Tanks", "Storage Accessories", "Tank Fittings", "Water Tank Connectors"],
      paints: [
        "Interior Wall Paint", "Exterior Wall Paint", "Emulsion Paint", "Enamel Paint", "Wall Putty",
        "Primer", "Waterproofing", "Wood Finishes", "Painting Brushes", "Rollers", "Painting Tools",
        "Paint Accessories"
      ],
      "electrical-lighting": [
        "LED Bulbs", "LED Panels", "Ceiling Lights", "Decorative Lights", "Electrical Accessories",
        "Switches", "Wires", "Fans", "Other Lighting Products"
      ],
      "home-improvement": ["Hardware Fittings", "Home Improvement Accessories"]
    };

    Object.entries(children).forEach(([parentSlug, names]) => {
      names.forEach((name, index) => {
        insertCategory.run(
          slugifyName(name),
          name,
          `Explore ${name.toLowerCase()} at Sandeep Sanitary. Verified product details can be added by the store administrator.`,
          roots.find(([slug]) => slug === parentSlug)?.[3] ?? "",
          rootIds.get(parentSlug),
          index
        );
      });
    });
  }

  const productCount = database.prepare("SELECT COUNT(*) AS count FROM products").get() as { count: number };
  if (productCount.count === 0) {
    const sampleProducts = [
      ["Wall-Hung Basin", "wash-basins", "SS-DEMO-BASIN-01", "A clean wall-hung basin concept for customer enquiries. Replace with verified inventory data.", 4500, 3999, "/images/placeholders/sanitaryware.svg"],
      ["Pedestal Wash Basin", "pedestal-wash-basins", "SS-DEMO-BASIN-02", "A representative pedestal basin listing awaiting owner-approved product photography.", 5200, null, "/images/placeholders/sanitaryware.svg"],
      ["One-Piece Toilet", "one-piece-toilets", "SS-DEMO-TOILET-01", "Sample one-piece toilet entry for catalogue demonstration only.", 18500, 16900, "/images/placeholders/sanitaryware.svg"],
      ["Basin Mixer Tap", "basin-mixers", "SS-DEMO-TAP-01", "Sample basin mixer listing with editable specifications and pricing.", 3200, 2899, "/images/placeholders/fittings.svg"],
      ["Overhead Shower", "overhead-showers", "SS-DEMO-SHOWER-01", "Representative overhead shower entry for testing search and enquiries.", 4100, null, "/images/placeholders/fittings.svg"],
      ["Health Faucet", "health-faucets", "SS-DEMO-FAUCET-01", "Sample health faucet listing. Availability must be confirmed with the store.", 1250, 1099, "/images/placeholders/fittings.svg"],
      ["CPVC Pipe", "cpvc-pipes", "SS-DEMO-PIPE-01", "Sample CPVC pipe listing for plumbing category demonstration.", 780, null, "/images/placeholders/plumbing.svg"],
      ["Water Storage Tank", "water-tanks", "SS-DEMO-TANK-01", "Representative water tank entry with owner-editable size and colour options.", 9200, 8499, "/images/placeholders/water-tank.svg"],
      ["Interior Wall Paint", "interior-wall-paint", "SS-DEMO-PAINT-01", "Sample paint listing with no unverified brand or coverage claims.", 2450, null, "/images/placeholders/paint.svg"],
      ["LED Panel Light", "led-panels", "SS-DEMO-LIGHT-01", "Sample LED panel listing for lighting category demonstration.", 1350, 1199, "/images/placeholders/lighting.svg"],
      ["Bathroom Accessories Set", "bathroom-accessories-sets", "SS-DEMO-ACCESSORY-01", "Representative accessories set entry awaiting verified product images.", 2800, 2499, "/images/placeholders/hardware.svg"],
      ["Angle Valve", "angle-valves", "SS-DEMO-VALVE-01", "Sample angle valve listing with editable model and specification fields.", 620, null, "/images/placeholders/plumbing.svg"]
    ];
    const insertProduct = database.prepare(`
      INSERT INTO products
        (slug, name, brand, model, category_id, description, specifications, sizes, colors,
         price, discounted_price, stock_status, featured, is_sample)
      VALUES (?, ?, '', ?, ?, ?, ?, '[]', '[]', ?, ?, 'enquire', ?, 1)
    `);
    const insertImage = database.prepare(
      "INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, 0)"
    );
    sampleProducts.forEach(([name, categorySlug, model, description, price, discountedPrice, image], index) => {
      const category = database.prepare("SELECT id FROM categories WHERE slug = ?").get(categorySlug) as { id: number };
      const result = insertProduct.run(
        `sample-${slugifyName(String(name))}`,
        name,
        model,
        category.id,
        description,
        JSON.stringify({ Material: "To be confirmed", Finish: "To be confirmed", Warranty: "As per verified manufacturer information" }),
        price,
        discountedPrice,
        index < 4 ? 1 : 0
      );
      insertImage.run(result.lastInsertRowid, image, `${String(name)} sample placeholder`);
    });
  }

  const adminCount = database.prepare("SELECT COUNT(*) AS count FROM admins").get() as { count: number };
  const ownerEmail = (process.env.OWNER_EMAIL || "sandeepkr93276@gmail.com").toLowerCase();
  const ownerAdmin = database.prepare("SELECT id FROM admins WHERE username = ?").get(ownerEmail) as { id: number } | undefined;
  if (!ownerAdmin && adminCount.count > 0) {
    const previousAdmin = database.prepare("SELECT id FROM admins ORDER BY id LIMIT 1").get() as { id: number } | undefined;
    if (previousAdmin) {
      database.prepare("UPDATE admins SET username = ? WHERE id = ?").run(ownerEmail, previousAdmin.id);
    }
  }
  const currentAdminCount = database.prepare("SELECT COUNT(*) AS count FROM admins").get() as { count: number };
  if (currentAdminCount.count === 0) {
    const username = ownerEmail;
    const fallbackPassword = process.env.NODE_ENV === "production" ? crypto.randomUUID() : "SandeepSanitary!2026";
    const password = process.env.ADMIN_PASSWORD || fallbackPassword;
    database
      .prepare("INSERT INTO admins (username, password_hash) VALUES (?, ?)")
      .run(username, bcrypt.hashSync(password, 12));
    if (process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD) {
      console.warn("Using development-only admin credentials. Configure ADMIN_PASSWORD before deployment.");
    }
  }
}

function migrateRequestedCategories(database: Database.Database) {
  const requested = [
    ["table-top-basins", "Table Top Basins", "sanitaryware"],
    ["countertop-basins", "Countertop Basins", "sanitaryware"],
    ["corner-basins", "Corner Basins", "sanitaryware"],
    ["wall-mounted-basins", "Wall Mounted Basins", "sanitaryware"],
    ["toilets-and-commodes", "Toilets and Commodes", "sanitaryware"],
    ["showers", "Showers", "bathroom-fittings"],
    ["shower-panels", "Shower Panels", "bathroom-fittings"],
    ["kitchen-sinks", "Kitchen Sinks", "sanitaryware"],
    ["bathroom-tiles", "Bathroom Tiles", "home-improvement"],
    ["sanitaryware-brands", "Sanitaryware Brands", "sanitaryware"]
  ] as const;
  const insert = database.prepare(
    "INSERT OR IGNORE INTO categories (slug, name, description, image, parent_id, sort_order, is_sample) VALUES (?, ?, ?, '', ?, 90, 1)"
  );
  for (const [slug, name, parentSlug] of requested) {
    const parent = database.prepare("SELECT id FROM categories WHERE slug = ?").get(parentSlug) as { id: number } | undefined;
    if (!parent) continue;
    insert.run(slug, name, `Explore ${name.toLowerCase()} at Sandeep Sanitary. Add verified product images and prices in the owner dashboard.`, parent.id);
  }
}

function migrateUniqueCatalogImages(database: Database.Database) {
  const categories = database.prepare("SELECT id, slug, name, image FROM categories").all() as {
    id: number;
    slug: string;
    name: string;
    image: string;
  }[];
  const categoryUpdate = database.prepare("UPDATE categories SET image = ? WHERE id = ?");
  for (const category of categories) {
    const count = database.prepare("SELECT COUNT(*) AS count FROM categories WHERE image = ?").get(category.image) as { count: number };
    if (!category.image || count.count > 1 || category.image.startsWith("/images/placeholders/")) {
      categoryUpdate.run(createCategoryPlaceholder(category.slug, category.name), category.id);
    }
  }

  const products = database.prepare("SELECT id, slug, name, model, is_sample FROM products").all() as {
    id: number;
    slug: string;
    name: string;
    model: string;
    is_sample: number;
  }[];
  const replaceImages = database.transaction(() => {
    for (const product of products) {
      const images = database.prepare("SELECT id, url FROM product_images WHERE product_id = ?").all(product.id) as {
        id: number;
        url: string;
      }[];
      const mustReplace =
        product.is_sample === 1 &&
        images.some((image) =>
          image.url.startsWith("/images/placeholders/") ||
          image.url.startsWith("/images/owner/price-guide") ||
          image.url.includes("collage")
        );
      if (!mustReplace) continue;
      const imageUrl = createProductPlaceholder(product.slug, product.name);
      database.prepare("DELETE FROM product_images WHERE product_id = ?").run(product.id);
      database
        .prepare("INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, 0)")
        .run(product.id, imageUrl, `${product.name} photo placeholder`);
    }
  });
  replaceImages();
  database
    .prepare("UPDATE products SET price = NULL, discounted_price = NULL WHERE model LIKE 'SS-DEMO-%' AND is_sample = 1")
    .run();
}

export async function createCustomerOrder(input: {
  name: string;
  phone: string;
  email: string;
  note: string;
  items: Array<{
    productId: number;
    slug: string;
    name: string;
    model: string;
    brand: string;
    quantity: number;
    unitPrice: number;
  }>;
}) {
  const total = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  if (isRemoteDatabase) {
    const created = await tursoTransaction(async (transaction) => {
      await transaction.run(`
        INSERT INTO customers (name, phone, email)
        VALUES (?, ?, ?)
        ON CONFLICT(phone) DO UPDATE SET name = excluded.name, email = excluded.email, updated_at = CURRENT_TIMESTAMP
      `, [input.name, input.phone, input.email]);
      const customer = await transaction.get("SELECT id FROM customers WHERE phone = ?", [input.phone]) as { id: number };
      const draftNumber = `DRAFT-${crypto.randomUUID()}`;
      const result = await transaction.run(`
        INSERT INTO orders (
          order_number, customer_id, customer_name, customer_phone, customer_email,
          subtotal, total, status, order_type, payment_method, customer_note
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_confirmation', 'store_pickup', 'pay_at_shop', ?)
      `, [draftNumber, customer.id, input.name, input.phone, input.email, total, total, input.note]);
      const orderId = result.lastInsertRowid;
      const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
      const orderNumber = `SS-${date}-${String(orderId).padStart(6, "0")}`;
      await transaction.run("UPDATE orders SET order_number = ? WHERE id = ?", [orderNumber, orderId]);
      for (const item of input.items) {
        await transaction.run(`
          INSERT INTO order_items (
            order_id, product_id, product_slug, product_name, model, brand, quantity, unit_price, line_total
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [orderId, item.productId, item.slug, item.name, item.model, item.brand, item.quantity, item.unitPrice, item.unitPrice * item.quantity]);
      }
      await transaction.run(`
        INSERT INTO order_history (order_id, previous_status, next_status, note, changed_by)
        VALUES (?, NULL, 'pending_confirmation', 'Customer submitted store pickup order.', 'customer')
      `, [orderId]);
      return { id: orderId, orderNumber, customerId: customer.id, total };
    });
    return created;
  }
  const localDatabase = db;
  if (!localDatabase) throw new Error("SQLite database is not available. Configure TURSO_DATABASE_URL and TURSO_AUTH_TOKEN.");
  const create = localDatabase.transaction(() => {
    localDatabase.prepare(`
      INSERT INTO customers (name, phone, email)
      VALUES (?, ?, ?)
      ON CONFLICT(phone) DO UPDATE SET
        name = excluded.name,
        email = excluded.email,
        updated_at = CURRENT_TIMESTAMP
    `).run(input.name, input.phone, input.email);
    const customer = localDatabase.prepare("SELECT id FROM customers WHERE phone = ?").get(input.phone) as { id: number };
    const total = input.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const draftNumber = `DRAFT-${crypto.randomUUID()}`;
    const result = localDatabase.prepare(`
      INSERT INTO orders (
        order_number, customer_id, customer_name, customer_phone, customer_email,
        subtotal, total, status, order_type, payment_method, customer_note
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending_confirmation', 'store_pickup', 'pay_at_shop', ?)
    `).run(draftNumber, customer.id, input.name, input.phone, input.email, total, total, input.note);
    const orderId = Number(result.lastInsertRowid);
    const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
    const orderNumber = `SS-${date}-${String(orderId).padStart(6, "0")}`;
    localDatabase.prepare("UPDATE orders SET order_number = ? WHERE id = ?").run(orderNumber, orderId);
    const insertItem = localDatabase.prepare(`
      INSERT INTO order_items (
        order_id, product_id, product_slug, product_name, model, brand, quantity, unit_price, line_total
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const item of input.items) {
      insertItem.run(
        orderId,
        item.productId,
        item.slug,
        item.name,
        item.model,
        item.brand,
        item.quantity,
        item.unitPrice,
        item.unitPrice * item.quantity
      );
    }
    localDatabase.prepare(`
      INSERT INTO order_history (order_id, previous_status, next_status, note, changed_by)
      VALUES (?, NULL, 'pending_confirmation', 'Customer submitted store pickup order.', 'customer')
    `).run(orderId);
    return { id: orderId, orderNumber, customerId: customer.id, total };
  });
  return create();
}

export async function getOrders(): Promise<StorePickupOrder[]> {
  if (isRemoteDatabase) {
    const rows = await tursoAll("SELECT * FROM orders ORDER BY created_at DESC, id DESC");
    return Promise.all(rows.map(async (row) => {
      const orderId = Number(row.id);
      const items = await tursoAll("SELECT * FROM order_items WHERE order_id = ? ORDER BY id", [orderId]);
      const history = await tursoAll("SELECT * FROM order_history WHERE order_id = ? ORDER BY id", [orderId]);
      return parseOrder(row, items, history);
    }));
  }
  const localDatabase = db;
  if (!localDatabase) throw new Error("Database is not configured.");
  const rows = localDatabase.prepare("SELECT * FROM orders ORDER BY created_at DESC, id DESC").all() as Record<string, unknown>[];
  return rows.map((row) => {
    const orderId = Number(row.id);
    const items = localDatabase.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(orderId) as Record<string, unknown>[];
    const history = localDatabase.prepare("SELECT * FROM order_history WHERE order_id = ? ORDER BY id").all(orderId) as Record<string, unknown>[];
    return parseOrder(row, items, history);
  });
}

function parseOrder(row: Record<string, unknown>, items: Record<string, unknown>[], history: Record<string, unknown>[]): StorePickupOrder {
  const orderId = Number(row.id);
  return {
    id: orderId,
    orderNumber: String(row.order_number),
    customerId: Number(row.customer_id),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerEmail: String(row.customer_email),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    status: String(row.status) as StorePickupOrder["status"],
    orderType: "store_pickup",
    paymentMethod: "pay_at_shop",
    customerNote: String(row.customer_note),
    whatsappOpenedAt: row.whatsapp_opened_at ? String(row.whatsapp_opened_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    items: items.map((item) => ({
      id: Number(item.id),
      productId: item.product_id === null ? null : Number(item.product_id),
      productSlug: String(item.product_slug),
      productName: String(item.product_name),
      model: String(item.model),
      brand: String(item.brand),
      quantity: Number(item.quantity),
      unitPrice: Number(item.unit_price),
      lineTotal: Number(item.line_total)
    })),
    history: history.map((entry) => ({
      id: Number(entry.id),
      previousStatus: entry.previous_status ? String(entry.previous_status) as StorePickupOrder["status"] : null,
      nextStatus: String(entry.next_status) as StorePickupOrder["status"],
      note: String(entry.note),
      changedBy: String(entry.changed_by),
      createdAt: String(entry.created_at)
    }))
  };
}

export async function getCustomers(): Promise<CustomerRecord[]> {
  return (await sqlAll(`
    SELECT c.*, COUNT(o.id) AS order_count,
      COALESCE(SUM(CASE WHEN o.status = 'picked_up' THEN o.total ELSE 0 END), 0) AS total_spent,
      MAX(o.created_at) AS last_order_at
    FROM customers c
    LEFT JOIN orders o ON o.customer_id = c.id
    GROUP BY c.id
    ORDER BY last_order_at DESC, c.created_at DESC
  `)).map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    orderCount: Number(row.order_count),
    totalSpent: Number(row.total_spent),
    lastOrderAt: row.last_order_at ? String(row.last_order_at) : null
  }));
}

export async function getProductReviews(productSlug: string): Promise<Review[]> {
  const rows = await sqlAll(`
    SELECT * FROM reviews
    WHERE status = 'approved' AND product_slug = ?
    ORDER BY created_at DESC
  `, [productSlug]);
  return rows.map((row) => ({
    id: Number(row.id),
    customerName: String(row.customer_name),
    rating: Number(row.rating),
    content: String(row.content),
    imageUrl: String(row.image_url),
    productSlug: String(row.product_slug),
    verifiedPurchase: Boolean(row.verified_purchase),
    status: String(row.status) as Review["status"],
    createdAt: String(row.created_at)
  }));
}

function slugifyName(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const db = isRemoteDatabase || process.env.VERCEL
  ? null
  : globalDatabase.sandeepDatabase ?? (globalDatabase.sandeepDatabase = createDatabase());

function localDatabase() {
  if (!db) throw new Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to use the Vercel database.");
  return db;
}

export async function sqlGet<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args: unknown[] = []) {
  if (isRemoteDatabase) return tursoGet<T>(sql, args);
  return localDatabase().prepare(sql).get(...args) as T | undefined;
}

export async function sqlAll<T extends Record<string, unknown> = Record<string, unknown>>(sql: string, args: unknown[] = []) {
  if (isRemoteDatabase) return tursoAll<T>(sql, args);
  return localDatabase().prepare(sql).all(...args) as T[];
}

export async function sqlRun(sql: string, args: unknown[] = []) {
  if (isRemoteDatabase) return tursoRun(sql, args);
  const result = localDatabase().prepare(sql).run(...args);
  return { changes: result.changes, lastInsertRowid: Number(result.lastInsertRowid) };
}

type ProductMutation = {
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
  stockStatus: Product["stockStatus"];
  featured: boolean;
  isSample: boolean;
  images: Array<{ url: string; alt: string }>;
};

export async function insertProductRecord(product: ProductMutation) {
  const insertSql = `
    INSERT INTO products
      (slug, name, name_hi, brand, model, category_id, description, description_hi, specifications, sizes, colors,
       price, discounted_price, stock_status, featured, is_sample)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
  const values = [
    product.slug, product.name, product.nameHi, product.brand, product.model, product.categoryId,
    product.description, product.descriptionHi, JSON.stringify(product.specifications), JSON.stringify(product.sizes),
    JSON.stringify(product.colors), product.price, product.discountedPrice, product.stockStatus,
    product.featured ? 1 : 0, product.isSample ? 1 : 0
  ];
  if (isRemoteDatabase) {
    return tursoTransaction(async (transaction) => {
      const result = await transaction.run(insertSql, values);
      const productId = result.lastInsertRowid;
      for (const [index, image] of product.images.entries()) {
        await transaction.run(
          "INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)",
          [productId, image.url, image.alt, index]
        );
      }
      return productId;
    });
  }
  const database = localDatabase();
  return database.transaction(() => {
    const result = database.prepare(insertSql).run(...values);
    const productId = Number(result.lastInsertRowid);
    const insertImage = database.prepare("INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)");
    product.images.forEach((image, index) => insertImage.run(productId, image.url, image.alt, index));
    return productId;
  })();
}

export async function updateProductRecord(productId: number, product: ProductMutation) {
  const updateSql = `
    UPDATE products SET
      slug = ?, name = ?, name_hi = ?, brand = ?, model = ?, category_id = ?, description = ?, description_hi = ?, specifications = ?,
      sizes = ?, colors = ?, price = ?, discounted_price = ?, stock_status = ?, featured = ?, is_sample = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  const values = [
    product.slug, product.name, product.nameHi, product.brand, product.model, product.categoryId,
    product.description, product.descriptionHi, JSON.stringify(product.specifications), JSON.stringify(product.sizes),
    JSON.stringify(product.colors), product.price, product.discountedPrice, product.stockStatus,
    product.featured ? 1 : 0, product.isSample ? 1 : 0, productId
  ];
  if (isRemoteDatabase) {
    return tursoTransaction(async (transaction) => {
      await transaction.run(updateSql, values);
      await transaction.run("DELETE FROM product_images WHERE product_id = ?", [productId]);
      for (const [index, image] of product.images.entries()) {
        await transaction.run(
          "INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)",
          [productId, image.url, image.alt, index]
        );
      }
    });
  }
  const database = localDatabase();
  return database.transaction(() => {
    database.prepare(updateSql).run(...values);
    database.prepare("DELETE FROM product_images WHERE product_id = ?").run(productId);
    const insertImage = database.prepare("INSERT INTO product_images (product_id, url, alt, sort_order) VALUES (?, ?, ?, ?)");
    product.images.forEach((image, index) => insertImage.run(productId, image.url, image.alt, index));
  })();
}

export async function updateOrderStatusRecord(input: {
  orderId: number;
  previousStatus: string;
  nextStatus: string;
  note: string;
  changedBy: string;
}) {
  if (isRemoteDatabase) {
    return tursoTransaction(async (transaction) => {
      await transaction.run("UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [input.nextStatus, input.orderId]);
      await transaction.run(`
        INSERT INTO order_history (order_id, previous_status, next_status, note, changed_by)
        VALUES (?, ?, ?, ?, ?)
      `, [input.orderId, input.previousStatus, input.nextStatus, input.note, input.changedBy]);
    });
  }
  const database = localDatabase();
  return database.transaction(() => {
    database.prepare("UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(input.nextStatus, input.orderId);
    database.prepare(`
      INSERT INTO order_history (order_id, previous_status, next_status, note, changed_by)
      VALUES (?, ?, ?, ?, ?)
    `).run(input.orderId, input.previousStatus, input.nextStatus, input.note, input.changedBy);
  })();
}

function parseProduct(row: Record<string, unknown>, images: ProductImage[] = []): Product {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    nameHi: String(row.name_hi ?? ""),
    brand: String(row.brand ?? ""),
    model: String(row.model ?? ""),
    categoryId: Number(row.category_id),
    categoryName: row.category_name ? String(row.category_name) : undefined,
    categoryNameHi: row.category_name_hi ? String(row.category_name_hi) : undefined,
    categorySlug: row.category_slug ? String(row.category_slug) : undefined,
    description: String(row.description ?? ""),
    descriptionHi: String(row.description_hi ?? ""),
    specifications: JSON.parse(String(row.specifications ?? "{}")),
    sizes: JSON.parse(String(row.sizes ?? "[]")),
    colors: JSON.parse(String(row.colors ?? "[]")),
    price: row.price === null ? null : Number(row.price),
    discountedPrice: row.discounted_price === null ? null : Number(row.discounted_price),
    stockStatus: String(row.stock_status) as Product["stockStatus"],
    featured: Boolean(row.featured),
    isSample: Boolean(row.is_sample),
    images,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at)
  };
}

async function productImages(productId: number): Promise<ProductImage[]> {
  return (await sqlAll("SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order, id", [productId])).map((row) => ({
    id: Number(row.id),
    productId: Number(row.product_id),
    url: String(row.url),
    alt: String(row.alt),
    sortOrder: Number(row.sort_order)
  }));
}

export async function getSettings(): Promise<Settings> {
  const rows = await sqlAll<{ key: string; value: string }>("SELECT key, value FROM settings");
  const values = Object.fromEntries(rows.map((row) => [row.key, JSON.parse(row.value)]));
  return { ...defaultSettings, ...values } as Settings;
}

export async function updateSettings(nextSettings: Partial<Settings>) {
  for (const [key, value] of Object.entries(nextSettings)) {
    await sqlRun(`
      INSERT INTO settings (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `, [key, JSON.stringify(value)]);
  }
  return getSettings();
}

export async function getCategories(parentId?: number | null): Promise<Category[]> {
  const rows = await sqlAll(`
      SELECT c.*, COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_id = c.id
      ${parentId === undefined ? "" : "WHERE c.parent_id IS ?"}
      GROUP BY c.id
      ORDER BY c.sort_order, c.name
    `, parentId === undefined ? [] : [parentId]);
  return rows.map((row) => ({
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    nameHi: String(row.name_hi ?? ""),
    description: String(row.description),
    descriptionHi: String(row.description_hi ?? ""),
    image: String(row.image),
    parentId: row.parent_id === null ? null : Number(row.parent_id),
    sortOrder: Number(row.sort_order),
    isSample: Boolean(row.is_sample),
    productCount: Number(row.product_count)
  }));
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const row = await sqlGet("SELECT * FROM categories WHERE slug = ?", [slug]);
  return row
    ? {
        id: Number(row.id),
        slug: String(row.slug),
        name: String(row.name),
        nameHi: String(row.name_hi ?? ""),
        description: String(row.description),
        descriptionHi: String(row.description_hi ?? ""),
        image: String(row.image),
        parentId: row.parent_id === null ? null : Number(row.parent_id),
        sortOrder: Number(row.sort_order),
        isSample: Boolean(row.is_sample)
      }
    : null;
}

export type ProductQuery = {
  search?: string;
  category?: string;
  sort?: "featured" | "newest" | "price-low" | "price-high" | "name";
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  limit?: number;
};

export async function getProducts(query: ProductQuery = {}): Promise<Product[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (query.search) {
    clauses.push("(p.name LIKE ? OR p.name_hi LIKE ? OR p.brand LIKE ? OR p.model LIKE ? OR p.description_hi LIKE ? OR c.name LIKE ? OR c.name_hi LIKE ?)");
    const term = `%${query.search}%`;
    params.push(term, term, term, term, term, term, term);
  }
  if (query.category) {
    clauses.push("(c.slug = ? OR c.id = ? OR c.parent_id = (SELECT id FROM categories WHERE slug = ?))");
    const category = await getCategoryBySlug(query.category);
    params.push(query.category, category?.id ?? -1, query.category);
  }
  if (query.featured) clauses.push("p.featured = 1");
  if (query.minPrice !== undefined) {
    clauses.push("COALESCE(p.discounted_price, p.price) >= ?");
    params.push(query.minPrice);
  }
  if (query.maxPrice !== undefined) {
    clauses.push("COALESCE(p.discounted_price, p.price) <= ?");
    params.push(query.maxPrice);
  }
  const order = {
    featured: "p.featured DESC, p.updated_at DESC",
    newest: "p.created_at DESC",
    "price-low": "COALESCE(p.discounted_price, p.price) ASC",
    "price-high": "COALESCE(p.discounted_price, p.price) DESC",
    name: "p.name ASC"
  }[query.sort ?? "featured"];
  const rows = await sqlAll(`
      SELECT p.*, c.name AS category_name, c.name_hi AS category_name_hi, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      ${clauses.length ? `WHERE ${clauses.join(" AND ")}` : ""}
      ORDER BY ${order}
      LIMIT ?
    `, [...params, query.limit ?? 200]);
  return Promise.all(rows.map(async (row) => parseProduct(row, await productImages(Number(row.id)))));
}

export async function getBestSellingProducts(limit = 6): Promise<Product[]> {
  const rows = await sqlAll(`
    SELECT p.*, c.name AS category_name, c.name_hi AS category_name_hi, c.slug AS category_slug,
      SUM(oi.quantity) AS picked_up_quantity
    FROM products p
    JOIN categories c ON c.id = p.category_id
    JOIN order_items oi ON oi.product_id = p.id
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status = 'picked_up'
    GROUP BY p.id
    ORDER BY picked_up_quantity DESC, p.name ASC
    LIMIT ?
  `, [limit]);
  return Promise.all(rows.map(async (row) => parseProduct(row, await productImages(Number(row.id)))));
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await sqlGet(`
      SELECT p.*, c.name AS category_name, c.name_hi AS category_name_hi, c.slug AS category_slug
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
    `, [slug]);
  return row ? parseProduct(row, await productImages(Number(row.id))) : null;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  return (await sqlAll("SELECT * FROM gallery_items ORDER BY sort_order, id DESC")).map((row) => ({
    id: Number(row.id),
    category: String(row.category),
    title: String(row.title),
    caption: String(row.caption),
    imageUrl: String(row.image_url),
    sortOrder: Number(row.sort_order),
    isSample: Boolean(row.is_sample),
    createdAt: String(row.created_at)
  }));
}

export async function getProjects(status: "published" | "all" = "published"): Promise<Project[]> {
  const rows = await sqlAll(`SELECT * FROM projects ${status === "all" ? "" : "WHERE status = 'published'"} ORDER BY created_at DESC`);
  return rows.map((row) => ({
    id: Number(row.id),
    slug: String(row.slug),
    title: String(row.title),
    category: String(row.category),
    location: String(row.location),
    description: String(row.description),
    imageUrl: String(row.image_url),
    beforeImageUrl: String(row.before_image_url),
    afterImageUrl: String(row.after_image_url),
    productsUsed: JSON.parse(String(row.products_used ?? "[]")),
    status: String(row.status) as Project["status"],
    isSample: Boolean(row.is_sample),
    createdAt: String(row.created_at)
  }));
}

export async function getReviews(status: "approved" | "all" = "approved"): Promise<Review[]> {
  const rows = await sqlAll(`SELECT * FROM reviews ${status === "all" ? "" : "WHERE status = 'approved'"} ORDER BY created_at DESC`);
  return rows.map((row) => ({
    id: Number(row.id),
    customerName: String(row.customer_name),
    rating: Number(row.rating),
    content: String(row.content),
    imageUrl: String(row.image_url),
    productSlug: String(row.product_slug ?? ""),
    verifiedPurchase: Boolean(row.verified_purchase),
    status: String(row.status) as Review["status"],
    createdAt: String(row.created_at)
  }));
}

export async function getEnquiries(): Promise<Enquiry[]> {
  return (await sqlAll("SELECT * FROM enquiries ORDER BY created_at DESC")).map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    phone: String(row.phone),
    email: String(row.email),
    productInterest: String(row.product_interest),
    message: String(row.message),
    status: String(row.status) as Enquiry["status"],
    createdAt: String(row.created_at)
  }));
}

export async function getBrands() {
  return (await sqlAll("SELECT * FROM brands ORDER BY name")).map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    description: String(row.description),
    isVerified: Boolean(row.is_verified)
  }));
}

export async function getDashboardStats() {
  const counts = await Promise.all([
    sqlGet("SELECT COUNT(*) AS count FROM products"),
    sqlGet("SELECT COUNT(*) AS count FROM categories"),
    sqlGet("SELECT COUNT(*) AS count FROM orders"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'pending_confirmation'"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'confirmed'"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'preparing'"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'ready_for_pickup'"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'picked_up'"),
    sqlGet("SELECT COUNT(*) AS count FROM orders WHERE status = 'cancelled'"),
    sqlGet("SELECT COUNT(*) AS count FROM customers"),
    sqlGet("SELECT COALESCE(SUM(total), 0) AS total FROM orders WHERE status = 'picked_up'"),
    sqlGet("SELECT COUNT(*) AS count FROM enquiries"),
    sqlGet("SELECT COUNT(*) AS count FROM enquiries WHERE status = 'new'"),
    sqlGet("SELECT COUNT(*) AS count FROM reviews"),
    sqlGet("SELECT COUNT(*) AS count FROM reviews WHERE status = 'pending'"),
    sqlGet("SELECT COUNT(*) AS count FROM reviews WHERE status = 'approved'"),
    sqlGet("SELECT COUNT(*) AS count FROM gallery_items"),
    sqlGet("SELECT COUNT(*) AS count FROM projects"),
    sqlGet("SELECT COUNT(*) AS count FROM brands")
  ]);
  const number = (row: Record<string, unknown> | undefined, column = "count") => Number(row?.[column] ?? 0);
  return {
    products: number(counts[0]),
    categories: number(counts[1]),
    totalOrders: number(counts[2]),
    pendingOrders: number(counts[3]),
    confirmedOrders: number(counts[4]),
    preparingOrders: number(counts[5]),
    readyForPickup: number(counts[6]),
    completedOrders: number(counts[7]),
    cancelledOrders: number(counts[8]),
    customers: number(counts[9]),
    completedSales: number(counts[10], "total"),
    enquiries: number(counts[11]),
    newEnquiries: number(counts[12]),
    reviews: number(counts[13]),
    pendingReviews: number(counts[14]),
    publishedReviews: number(counts[15]),
    galleryItems: number(counts[16]),
    projects: number(counts[17]),
    brands: number(counts[18])
  };
}
