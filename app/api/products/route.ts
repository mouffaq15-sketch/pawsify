import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();
    const category = (searchParams.get("category") ?? "").trim();
    const sort = (searchParams.get("sort") ?? "").trim();
    const min = searchParams.get("min") ? Number(searchParams.get("min")) : null;
    const max = searchParams.get("max") ? Number(searchParams.get("max")) : null;
    const limitRaw = Number(searchParams.get("limit"));
    const limit = Number.isSafeInteger(limitRaw) && limitRaw > 0 ? Math.min(50, limitRaw) : null;
    const slugs = searchParams.getAll("slug").slice(0, 100);

    const all = await db.select().from(products);

    let filtered = slugs.length ? all.filter((p) => slugs.includes(p.slug)) : all;
    if (category) filtered = filtered.filter((p) => p.category === category);
    if (q) {
      const needle = q.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(needle));
    }
    if (min !== null || max !== null) {
      filtered = filtered.filter((p) => {
        if (p.price === null) return false;
        if (min !== null && p.price < min) return false;
        if (max !== null && p.price > max) return false;
        return true;
      });
    }

    if (sort === "price-asc") {
      filtered = [...filtered].sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
    } else if (sort === "price-desc") {
      filtered = [...filtered].sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    } else if (sort === "name") {
      filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name, "ar"));
    }

    if (limit) filtered = filtered.slice(0, limit);

    return NextResponse.json(
      filtered.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        price: p.price,
        imageUrl: p.imageUrl,
        featured: p.featured,
        available: p.available,
      })),
    );
  } catch (err) {
    console.error("[api/products]", err);
    return NextResponse.json({ error: "تعذّر تحميل المنتجات" }, { status: 500 });
  }
}
