import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { isValidEmail } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const message = String(body?.message ?? "").trim();

    const errors: Record<string, string> = {};
    if (!name) errors.name = "يرجى إدخال الاسم";
    if (!isValidEmail(email)) errors.email = "يرجى إدخال بريد إلكتروني صحيح";
    if (!message) errors.message = "يرجى كتابة رسالتك";
    if (name.length > 120) errors.name = "الاسم طويل جداً";
    if (email.length > 200) errors.email = "البريد طويل جداً";
    if (message.length > 3000) errors.message = "الرسالة طويلة جداً";
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    await db.insert(contactMessages).values({ name, email, message, status: "new" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/contact]", err);
    return NextResponse.json({ ok: false, error: "تعذّر إرسال الرسالة حالياً" }, { status: 500 });
  }
}
