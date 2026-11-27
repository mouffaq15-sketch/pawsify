import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { wholesaleInquiries } from "@/db/schema";
import { isValidEmail } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const storeName = String(body?.storeName ?? "").trim();
    const contactPerson = String(body?.contactPerson ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const quantity = String(body?.quantity ?? "").trim();
    const details = String(body?.details ?? "").trim();

    const errors: Record<string, string> = {};
    if (!storeName) errors.storeName = "يرجى إدخال اسم المتجر";
    if (!phone) errors.phone = "يرجى إدخال رقم الهاتف";
    if (!quantity) errors.quantity = "يرجى إدخال الكمية التقريبية";
    if (!details) errors.details = "يرجى توضيح تفاصيل الطلب";
    if (storeName.length > 150) errors.storeName = "الاسم طويل جداً";
    if (phone.length > 30) errors.phone = "رقم الهاتف طويل جداً";
    if (quantity.length > 100) errors.quantity = "النص طويل جداً";
    if (details.length > 3000) errors.details = "النص طويل جداً";
    if (email && (email.length > 200 || !isValidEmail(email))) errors.email = "يرجى إدخال بريد إلكتروني صحيح";
    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    await db.insert(wholesaleInquiries).values({
      storeName,
      contactPerson: contactPerson || null,
      phone,
      email: email || null,
      quantity,
      details,
      status: "new",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/wholesale]", err);
    return NextResponse.json({ ok: false, error: "تعذّر إرسال الطلب حالياً" }, { status: 500 });
  }
}
