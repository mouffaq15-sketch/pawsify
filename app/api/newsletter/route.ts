import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { isValidEmail } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? "").trim();
    if (!isValidEmail(email) || email.length > 200) {
      return NextResponse.json({ ok: false, error: "يرجى إدخال بريد إلكتروني صحيح" }, { status: 400 });
    }
    await db
      .insert(newsletterSubscribers)
      .values({ email })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/newsletter]", err);
    return NextResponse.json({ ok: false, error: "تعذّر الاشتراك حالياً" }, { status: 500 });
  }
}
