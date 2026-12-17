import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const cookieName = "sandeep_admin_session";

export function getOwnerEmail() {
  return (process.env.OWNER_EMAIL || "sandeepkr93276@gmail.com").trim().toLowerCase();
}

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return new TextEncoder().encode(secret);
  if (process.env.NODE_ENV !== "production") return new TextEncoder().encode("local-development-secret");
  throw new Error("SESSION_SECRET must be configured in production.");
}

export async function createAdminSession(username: string) {
  if (username.trim().toLowerCase() !== getOwnerEmail()) {
    throw new Error("Only the configured owner can start an admin session.");
  }
  const token = await new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(cookieName);
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(cookieName)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    return typeof payload.username === "string" && payload.username.toLowerCase() === getOwnerEmail()
      ? { username: payload.username }
      : null;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}
