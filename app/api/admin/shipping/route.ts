import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { shippingZones } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin";
import { GOVERNORATES } from "@/lib/constants";

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    const rows = await db.select().from(shippingZones);
    const map = new Map(rows.map((r) => [r.governorate, r]));
    return NextResponse.json(GOVERNORATES.map((g) =>
      map.get(g) ?? { id: 0, governorate: g, cost: null, duration: null },
    ));
  } catch (err) {
    console.error("[api/admin/shipping GET]", err);
    return NextResponse.json({ error: "تعذّر تحميل مناطق التوصيل" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    const body = await req.json().catch(() => ({}));
    if (!Array.isArray(body?.zones) || body.zones.length > GOVERNORATES.length) {
      return NextResponse.json({ ok: false, error: "صيغة بيانات غير صالحة" }, { status: 400 });
    }

    const zones: Array<{ governorate: string; cost: number | null; duration: string | null }> = [];
    const seen = new Set<string>();
    for (const row of body.zones) {
      const governorate = String(row?.governorate ?? "").trim();
      if (!GOVERNORATES.some((g) => g === governorate) || seen.has(governorate)) {
        return NextResponse.json({ ok: false, error: "محافظة غير صالحة أو مكررة" }, { status: 400 });
      }
      seen.add(governorate);
      const raw = row?.cost;
      const rawText = String(raw ?? "").trim();
      let cost: number | null = null;
      if (rawText !== "") {
        const parsed = Number(rawText.replace(/,/g, ""));
        if (!/^\d[\d,]*$/.test(rawText) || !Number.isSafeInteger(parsed) || parsed < 0 || parsed > 2_147_483_647) {
          return NextResponse.json({ ok: false, error: `تكلفة التوصيل في ${governorate} غير صالحة` }, { status: 400 });
        }
        cost = parsed;
      }
      const duration = String(row?.duration ?? "").trim() || null;
      if (duration && duration.length > 100) {
        return NextResponse.json({ ok: false, error: `مدة التوصيل في ${governorate} طويلة جدًا` }, { status: 400 });
      }
      zones.push({ governorate, cost, duration });
    }

    await db.transaction(async (tx) => {
      for (const zone of zones) {
        await tx.insert(shippingZones).values(zone).onConflictDoUpdate({
          target: shippingZones.governorate,
          set: { cost: zone.cost, duration: zone.duration },
        });
      }
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/shipping PATCH]", err);
    return NextResponse.json({ ok: false, error: "تعذّر حفظ مناطق التوصيل" }, { status: 500 });
  }
}
