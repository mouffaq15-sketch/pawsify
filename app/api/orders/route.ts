import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { orders, products, shippingZones, type OrderItem } from "@/db/schema";
import { GOVERNORATES } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));

    const customerName = String(body?.customerName ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const governorate = String(body?.governorate ?? "").trim();
    const area = String(body?.area ?? "").trim();
    const landmark = String(body?.landmark ?? "").trim();
    const paymentMethod = String(body?.paymentMethod ?? "").trim();
    const notes = String(body?.notes ?? "").trim();

    const itemsRaw: unknown[] = Array.isArray(body?.items) ? body.items : [];
    const items: OrderItem[] = [];
    let invalidItems = itemsRaw.length === 0 || itemsRaw.length > 100;
    for (const raw of itemsRaw) {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) { invalidItems = true; break; }
      const item = raw as Record<string, unknown>;
      const qty = Number(item.qty);
      if (typeof item.slug !== "string" || !item.slug.trim() || !Number.isSafeInteger(qty) || qty < 1 || qty > 99) {
        invalidItems = true;
        break;
      }
      items.push({
        slug: item.slug.trim(),
        name: "",
        size: typeof item.size === "string" ? item.size.trim() || null : null,
        unitPrice: null,
        qty,
      });
    }

    const errors: Record<string, string> = {};
    if (!customerName) errors.customerName = "يرجى إدخال الاسم";
    if (!phone || phone.replace(/\D/g, "").length < 8) errors.phone = "يرجى إدخال رقم هاتف صحيح";
    if (!GOVERNORATES.some((g) => g === governorate)) errors.governorate = "يرجى اختيار محافظة صحيحة";
    if (customerName.length > 120 || area.length > 200 || landmark.length > 200 || notes.length > 1000 || paymentMethod.length > 100 || phone.length > 30) {
      errors.general = "أحد الحقول أطول من المسموح";
    }
    if (invalidItems) errors.items = "يرجى مراجعة المنتجات والكميات في السلة";

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    // Verify every item against the live product — block out-of-stock items
    const slugs = [...new Set(items.map((i) => i.slug).filter(Boolean))];
    const dbProducts = slugs.length > 0
      ? await db.select().from(products).where(inArray(products.slug, slugs))
      : [];
    const bySlug = new Map(dbProducts.map((p) => [p.slug, p]));

    for (const item of items) {
      const product = bySlug.get(item.slug);
      if (!product) {
        errors.items = `المنتج «${item.slug}» غير موجود حالياً`;
        break;
      }
      if (!product.available) {
        errors.items = `المنتج «${product.name}» نفذ مخزونه حالياً ولن يُرسل`;
        break;
      }
      if (product.price === null) {
        errors.items = `المنتج «${product.name}» غير متاح للطلب حالياً (السعر غير محدد)`;
        break;
      }
      // Use the server's current price, never the client payload's price
      item.unitPrice = product.price;
      item.name = product.name;
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json({ ok: false, errors }, { status: 400 });
    }

    const zone = await db
      .select()
      .from(shippingZones)
      .where(eq(shippingZones.governorate, governorate))
      .limit(1);

    const shippingCost = zone[0]?.cost ?? null;
    const hasUnknown = items.some((i) => i.unitPrice === null);
    const subtotal = hasUnknown ? null : items.reduce((s, i) => s + (i.unitPrice ?? 0) * i.qty, 0);
    const total = subtotal === null || shippingCost === null ? null : subtotal + shippingCost;

    const orderNumber = `PS-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(5).toString("hex").toUpperCase()}`;

    await db.insert(orders).values({
      orderNumber,
      customerName,
      phone,
      governorate,
      area: area || null,
      landmark: landmark || null,
      paymentMethod: paymentMethod || null,
      notes: notes || null,
      items,
      subtotal,
      shippingCost,
      total,
      status: "pending",
    });

    return NextResponse.json({ ok: true, orderNumber });
  } catch (err) {
    console.error("[api/orders]", err);
    return NextResponse.json({ ok: false, error: "تعذّر إنشاء الطلب حالياً" }, { status: 500 });
  }
}
