import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminSession, getOwnerEmail } from "@/lib/auth";
import { sqlGet } from "@/lib/db";

function secureEquals(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const username = typeof payload.username === "string" ? payload.username.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  if (typeof username !== "string" || typeof password !== "string") {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }
  if (username !== getOwnerEmail()) {
    return NextResponse.json({ error: "This admin area is restricted to the business owner." }, { status: 401 });
  }

  const environmentLoginConfigured = Boolean(process.env.ADMIN_PASSWORD);
  const environmentLoginValid =
    environmentLoginConfigured &&
    secureEquals(password, process.env.ADMIN_PASSWORD ?? "");
  const admin = await sqlGet<{ username: string; password_hash: string }>("SELECT username, password_hash FROM admins WHERE username = ?", [username]);
  const databaseLoginValid = admin ? bcrypt.compareSync(password, admin.password_hash) : false;

  if (!environmentLoginValid && !databaseLoginValid) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  await createAdminSession(username);
  return NextResponse.json({ ok: true, username: getOwnerEmail() });
}
