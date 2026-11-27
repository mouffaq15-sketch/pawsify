import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "pawsify_admin_v2";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 24 * 7;

function sessionSignature(issuedAt: string): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  // Fail closed if secrets are not configured. A password change revokes sessions.
  if (!secret || !password) return null;
  return createHmac("sha256", secret)
    .update(`pawsify-admin-v2:${issuedAt}:${password}`)
    .digest("hex");
}

export function createAdminSession(): string | null {
  const issuedAt = String(Date.now());
  const signature = sessionSignature(issuedAt);
  return signature ? `${issuedAt}.${signature}` : null;
}

export function verifyAdminSession(value: string | undefined): boolean {
  if (!value) return false;
  const parts = value.split(".");
  if (parts.length !== 2 || !/^\d{13}$/.test(parts[0]) || !/^[0-9a-f]{64}$/.test(parts[1])) {
    return false;
  }
  const issuedAt = Number(parts[0]);
  const age = Date.now() - issuedAt;
  if (age < -30_000 || age > ADMIN_SESSION_SECONDS * 1000) return false;
  const expected = sessionSignature(parts[0]);
  if (!expected) return false;
  return timingSafeEqual(Buffer.from(parts[1], "hex"), Buffer.from(expected, "hex"));
}

export async function isAdminRequest(): Promise<boolean> {
  const store = await cookies();
  return verifyAdminSession(store.get(ADMIN_COOKIE)?.value);
}
