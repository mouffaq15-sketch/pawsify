import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products, type Product } from "@/db/schema";
import { isAdminRequest } from "@/lib/admin";
import { CATEGORIES } from "@/lib/constants";
import { parseSize } from "@/lib/sizes";

function slugify(name: string): string {
  return name.trim().normalize("NFC").toLowerCase().replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "").replace(/-+/g, "-").replace(/^-|-$/g, "") || "product";
}

type ProductInput = Partial<typeof products.$inferInsert>;

function validateInput(raw: unknown, current?: Product): { errors: Record<string, string>; values: ProductInput } {
  const body = raw && typeof raw === "object" && !Array.isArray(raw)
    ? raw as Record<string, unknown> : {};
  const errors: Record<string, string> = {};
  const values: ProductInput = {};

  const name = body.name === undefined ? current?.name ?? "" : String(body.name ?? "").trim();
  const category = body.category === undefined ? current?.category ?? "" : String(body.category ?? "").trim();
  if (!name) errors.name = "يرجى إدخال اسم المنتج";
  if (!CATEGORIES.some((c) => c.id === category)) errors.category = "يرجى اختيار القسم";
  values.name = name;
  values.category = category;

  for (const key of ["description", "shortDescription", "ingredients", "feedingGuide", "imageUrl"] as const) {
    if (body[key] !== undefined || !current) {
      values[key] = String(body[key] ?? "").trim() || null;
    }
  }

  if (body.images !== undefined || !current) {
    const input = body.images ?? [];
    const list = (Array.isArray(input) ? input : String(input).split(/\r?\n/))
      .map((u) => String(u).trim())
      .filter((u) => u && /^(https?:\/\/|\/)/.test(u));
    values.images = [...new Set(list)].slice(0, 8);
    if (!values.images.length) values.images = null;
  }

  if (body.price !== undefined || !current) {
    const rawPrice = body.price;
    if (rawPrice === null || rawPrice === "" || rawPrice === undefined) {
      values.price = null;
    } else {
      const priceText = String(rawPrice).trim();
      const amount = Number(priceText.replace(/,/g, ""));
      if (!/^\d[\d,]*$/.test(priceText) || !Number.isSafeInteger(amount) || amount < 0) {
        errors.price = "أدخل سعرًا صحيحًا غير سالب";
      } else {
        values.price = amount;
      }
    }
  }

  if (body.stock !== undefined || !current) {
    const rawStock = body.stock ?? 0;
    const stock = Number(rawStock);
    if (!Number.isSafeInteger(stock) || stock < 0) {
      errors.stock = "أدخل كمية مخزون صحيحة غير سالبة";
    } else {
      values.stock = stock;
    }
  }

  if (body.sizes !== undefined || !current) {
    const input = body.sizes ?? "";
    const sizes = (Array.isArray(input) ? input : String(input).split(/[,،]/))
      .map((s) => String(s).trim()).filter(Boolean);
        // الأحجام بصيغة «الحجم=السعر»: نوحّد الصيغة ونجعل سعر المنتج الأساسي = أقل سعر
    const normalized = sizes.map((entry) => {
      const parsed = parseSize(entry);
      return parsed.price === null ? parsed.label : `${parsed.label}=${parsed.price}`;
    });
    values.sizes = normalized.length ? normalized : null;
    const sizePrices = sizes.map((entry) => parseSize(entry).price).filter((p): p is number => p !== null);
    if (sizePrices.length) {
      values.price = Math.min(...sizePrices);
      delete errors.price;
    }
  }
  if (body.featured !== undefined || !current) values.featured = body.featured === true;
  if (body.available !== undefined || !current) values.available = body.available !== false;

  if (!current) {
    // The public link is immutable after creation.
    values.slug = slugify(String(body.slug ?? name));
  }
  return { errors, values };
}

export async function GET() {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    return NextResponse.json(await db.select().from(products).orderBy(products.id));
  } catch (err) {
    console.error("[api/admin/products GET]", err);
    return NextResponse.json({ error: "تعذّر تحميل المنتجات" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    const { errors, values } = validateInput(await req.json().catch(() => ({})));
    if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 });
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.slug, values.slug!)).limit(1);
    if (existing.length) return NextResponse.json({ ok: false, errors: { name: "يوجد منتج بنفس الاسم أو الرابط" } }, { status: 409 });
    await db.insert(products).values(values as typeof products.$inferInsert);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/products POST]", err);
    return NextResponse.json({ ok: false, error: "تعذّر إضافة المنتج" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    const body = await req.json().catch(() => ({}));
    const id = Number(body?.id);
    if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: "معرّف غير صالح" }, { status: 400 });
    const current = await db.select().from(products).where(eq(products.id, id)).limit(1);
    if (!current.length) return NextResponse.json({ ok: false, error: "المنتج غير موجود" }, { status: 404 });
    const { errors, values } = validateInput(body, current[0]);
    if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 });
    await db.update(products).set({ ...values, updatedAt: new Date() }).where(eq(products.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/products PATCH]", err);
    return NextResponse.json({ ok: false, error: "تعذّر تعديل المنتج" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminRequest())) return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
  try {
    const id = Number(new URL(req.url).searchParams.get("id"));
    if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ ok: false, error: "معرّف غير صالح" }, { status: 400 });
    await db.delete(products).where(eq(products.id, id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/products DELETE]", err);
    return NextResponse.json({ ok: false, error: "تعذّر حذف المنتج" }, { status: 500 });
  }
}
