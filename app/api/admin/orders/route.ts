import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin";
import { ORDER_STATUSES } from "@/lib/constants";

export async function GET() {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  }
  try {
    const rows = await db.select().from(orders).orderBy(desc(orders.id)).limit(200);
    return NextResponse.json(rows);
  } catch (err) {
    console.error("[api/admin/orders GET]", err);
    return NextResponse.json({ error: "تعذّر تحميل الطلبات" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => ({}));
    const id = Number(body?.id);
    const status = String(body?.status ?? "").trim();
    if (!Number.isSafeInteger(id) || id <= 0) {
      return NextResponse.json({ ok: false, errors: { id: "معرّف غير صالح" } }, { status: 400 });
    }
    if (!ORDER_STATUSES.some((s) => s.id === status)) {
      return NextResponse.json({ ok: false, errors: { status: "حالة غير صالحة" } }, { status: 400 });
    }
    await db.update(orders).set({ status }).where(eq(orders.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/orders PATCH]", err);
    return NextResponse.json({ ok: false, error: "تعذّر تحديث الطلب" }, { status: 500 });
  }
}
