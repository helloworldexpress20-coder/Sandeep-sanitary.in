import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSettings, createCustomerOrder, getProductBySlug } from "@/lib/db";
import { sendOwnerNotification } from "@/lib/email";
import { formatCurrency, getWhatsAppUrl } from "@/lib/utils";

const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid mobile number."),
  email: z.string().trim().email().max(120).or(z.literal("")).default(""),
  note: z.string().trim().max(600).default(""),
  items: z.array(z.object({
    slug: z.string().trim().min(1).max(180),
    quantity: z.number().int().min(1).max(25)
  })).min(1).max(50),
  website: z.string().max(0).optional()
});

export async function POST(request: NextRequest) {
  const parsed = orderSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check your order details." }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });

  const quantities = new Map<string, number>();
  for (const item of parsed.data.items) {
    quantities.set(item.slug, (quantities.get(item.slug) ?? 0) + item.quantity);
  }
  if ([...quantities.values()].some((quantity) => quantity > 25)) {
    return NextResponse.json({ error: "The maximum quantity per product is 25." }, { status: 400 });
  }

  const orderItems = [];
  for (const [slug, quantity] of quantities) {
    const product = await getProductBySlug(slug);
    if (!product) {
      return NextResponse.json({ error: "A product in your cart is no longer available." }, { status: 409 });
    }
    if (product.stockStatus === "out_of_stock" || product.stockStatus === "discontinued") {
      return NextResponse.json({ error: `${product.name} is currently unavailable. Remove it from the cart to continue.` }, { status: 409 });
    }
    if (product.price === null || (product.isSample && !product.model.startsWith("PRICE-"))) {
      return NextResponse.json({ error: `${product.name} needs a confirmed price before it can be ordered.` }, { status: 409 });
    }
    orderItems.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      model: product.model,
      brand: product.brand,
      quantity,
      unitPrice: product.discountedPrice ?? product.price
    });
  }

  const order = await createCustomerOrder({
    name: parsed.data.customerName,
    phone: parsed.data.phone.replace(/\s+/g, ""),
    email: parsed.data.email,
    note: parsed.data.note,
    items: orderItems
  });
  const settings = await getSettings();
  const productsText = orderItems.map((item) =>
    [
      `${item.name}${item.brand ? ` (${item.brand})` : ""}`,
      `Quantity: ${item.quantity}`,
      `Price: ${formatCurrency(item.unitPrice)} each`,
      `Line total: ${formatCurrency(item.unitPrice * item.quantity)}`
    ].join("\n")
  ).join("\n\n");
  const whatsappMessage = [
    "NEW ORDER – SANDEEP SANITARY",
    "",
    `Order Number: ${order.orderNumber}`,
    "",
    `Customer Name: ${parsed.data.customerName}`,
    `Mobile: ${parsed.data.phone}`,
    "",
    "Products:",
    productsText,
    "",
    `Total Amount: ${formatCurrency(order.total)}`,
    "",
    "Order Type: Store Pickup",
    "Payment: Pay at Shop",
    "Order Status: Pending Confirmation",
    `Pickup Address: ${settings.address}`,
    `Pickup Hours: ${settings.openingHours}`,
    `Customer Note: ${parsed.data.note || "None"}`
  ].join("\n");

  await sendOwnerNotification(
    `New store pickup order ${order.orderNumber} — Sandeep Sanitary`,
    [
      "A new store pickup order was saved and is awaiting owner confirmation.",
      "",
      `Order: ${order.orderNumber}`,
      `Customer: ${parsed.data.customerName}`,
      `Mobile: ${parsed.data.phone}`,
      `Total: ${formatCurrency(order.total)}`,
      "Order type: Store pickup",
      "Payment: Pay at shop",
      "Status: Pending confirmation",
      "",
      productsText,
      "",
      `Customer note: ${parsed.data.note || "None"}`,
      "",
      "The customer must continue to WhatsApp and press Send to complete the request."
    ].join("\n")
  );

  return NextResponse.json({
    ok: true,
    orderNumber: order.orderNumber,
    status: "pending_confirmation",
    total: order.total,
    whatsappUrl: getWhatsAppUrl(settings.whatsapp, whatsappMessage),
    customerActionRequired: true
  }, { status: 201 });
}
