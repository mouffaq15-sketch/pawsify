import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createAdminSession } from "@/lib/admin";

// Best-effort brute-force throttle (per server instance): 8 failed attempts / 10 minutes / IP.
const attempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 10 * 60 * 1000;

function clientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_ATTEMPTS) {
    return NextResponse.json(
      { ok: false, error: "محاولات كثيرة. حاول مجدداً بعد بضع دقائق" },
      { status: 429 },
    );
  }
  if (attempts.size > 1000) {
    for (const [k, v] of attempts) if (v.resetAt <= now) attempts.delete(k);
  }
  try {
    const body = await req.json().catch(() => ({}));
    const password = typeof body?.password === "string" ? body.password : "";
    const configured = process.env.ADMIN_PASSWORD;

    if (!configured || !process.env.ADMIN_SESSION_SECRET) {
      return NextResponse.json(
        { ok: false, error: "لم تُضبط أسرار لوحة الإدارة في بيئة الخادم" },
        { status: 503 },
      );
    }

    const a = Buffer.from(password);
    const b = Buffer.from(configured);
    const valid = a.length === b.length && timingSafeEqual(a, b);
    if (!valid) {
      const cur = attempts.get(ip);
      if (cur && cur.resetAt > now) cur.count += 1;
      else attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
      return NextResponse.json({ ok: false, error: "كلمة المرور غير صحيحة" }, { status: 401 });
    }

    const token = createAdminSession();
    if (!token) {
      return NextResponse.json({ ok: false, error: "تعذّر إنشاء جلسة الإدارة" }, { status: 503 });
    }

    attempts.delete(ip);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: ADMIN_SESSION_SECONDS,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  } catch (err) {
    console.error("[api/admin/login]", err);
    return NextResponse.json({ ok: false, error: "تعذّر تسجيل الدخول" }, { status: 500 });
  }
}
