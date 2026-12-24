import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS, createAdminSession } from "@/lib/admin";
import { clientIp, isRateLimited, TOO_MANY } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
    try {
    if (isRateLimited(`login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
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
      return NextResponse.json({ ok: false, error: "كلمة المرور غير صحيحة" }, { status: 401 });
    }

    const token = createAdminSession();
    if (!token) {
      return NextResponse.json({ ok: false, error: "تعذّر إنشاء جلسة الإدارة" }, { status: 503 });
    }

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
