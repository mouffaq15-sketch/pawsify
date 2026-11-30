import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { whatsappSubscribers } from "@/db/schema";
import { normalizeIraqiMobile } from "@/lib/phone";
import { sendWelcomeMessage } from "@/lib/whatsapp";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    // حقل مخفي لصدّ الروبوتات: الزبون الحقيقي لا يراه فلا يملؤه.
    if (typeof body?.website === "string" && body.website.trim()) {
      return NextResponse.json({ ok: true });
    }

    const phone = normalizeIraqiMobile(String(body?.phone ?? ""));
    if (!phone) {
      return NextResponse.json(
        { ok: false, error: "يرجى إدخال رقم موبايل عراقي صحيح، مثل 07701234567" },
        { status: 400 },
      );
    }

    const inserted = await db
      .insert(whatsappSubscribers)
      .values({ phone })
      .onConflictDoNothing({ target: whatsappSubscribers.phone })
      .returning({ id: whatsappSubscribers.id });

    // الرسالة التلقائية تُرسل للمشترك الجديد فقط (لا تكرار عند إعادة الإدخال).
    if (inserted.length > 0) {
      const status = await sendWelcomeMessage(phone);
      await db
        .update(whatsappSubscribers)
        .set({ welcomeStatus: status })
        .where(eq(whatsappSubscribers.id, inserted[0].id));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/whatsapp]", err);
    return NextResponse.json({ ok: false, error: "تعذّر الاشتراك حالياً" }, { status: 500 });
  }
}
