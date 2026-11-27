import Link from "next/link";
import type { Metadata } from "next";
import { Search, RotateCcw, PackageOpen } from "lucide-react";
import { db } from "@/db";
import { products } from "@/db/schema";
import { CATEGORIES } from "@/lib/constants";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "متجر طعام القطط",
  description: "تصفح طعام القطط الجاف والرطب والمكافآت ومستلزمات القطط.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = first(sp.q).trim();
  const category = first(sp.category).trim();
  const minRaw = first(sp.min).trim();
  const maxRaw = first(sp.max).trim();
  const sort = first(sp.sort).trim() || "default";
  const min = minRaw ? Number(minRaw) : null;
  const max = maxRaw ? Number(maxRaw) : null;

  const all = await db.select().from(products);

  let filtered = all;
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

  const hasFilters = Boolean(q || category || minRaw || maxRaw || (sort && sort !== "default"));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-4 py-2 text-xs font-bold text-primary-dark">
          متجر طعام القطط
        </span>
        <h1 className="mt-4 text-3xl font-black text-ink lg:text-4xl">تصفّح المنتجات</h1>
        <p className="mt-2 text-muted">
          {filtered.length > 0
            ? `${filtered.length.toLocaleString("ar-EG")} منتج${filtered.length > 2 ? "اً" : ""}`
            : "لا توجد نتائج"}
        </p>
      </div>

      {/* Filters */}
      <form
        method="get"
        className="mt-8 rounded-3xl border border-line bg-white p-4"
        aria-label="بحث وتصفية"
      >
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="shop-q" className="sr-only">
              ابحث عن منتج
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" />
              <input
                id="shop-q"
                name="q"
                type="search"
                defaultValue={q}
                placeholder="ابحث عن منتج..."
                className="h-12 w-full rounded-2xl border border-line bg-bg pr-11 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="shop-category" className="sr-only">
              القسم
            </label>
            <select
              id="shop-category"
              name="category"
              defaultValue={category}
              className="h-12 w-full rounded-2xl border border-line bg-bg px-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">كل الأقسام</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3 md:col-span-3">
            <div className="flex-1">
              <label htmlFor="shop-min" className="sr-only">
                السعر الأدنى (د.ع)
              </label>
              <input
                id="shop-min"
                name="min"
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="الحد الأدنى"
                defaultValue={minRaw}
                className="h-12 w-full rounded-2xl border border-line bg-bg px-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex-1">
              <label htmlFor="shop-max" className="sr-only">
                السعر الأقصى (د.ع)
              </label>
              <input
                id="shop-max"
                name="max"
                type="number"
                min="0"
                inputMode="numeric"
                placeholder="الحد الأقصى"
                defaultValue={maxRaw}
                className="h-12 w-full rounded-2xl border border-line bg-bg px-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex gap-3 md:col-span-2">
            <div className="flex-1">
              <label htmlFor="shop-sort" className="sr-only">
                الترتيب
              </label>
              <select
                id="shop-sort"
                name="sort"
                defaultValue={sort}
                className="h-12 w-full rounded-2xl border border-line bg-bg px-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="default">الافتراضي</option>
                <option value="price-asc">السعر: الأقل أولاً</option>
                <option value="price-desc">السعر: الأعلى أولاً</option>
                <option value="name">الاسم أبجديا</option>
              </select>
            </div>
            <button
              type="submit"
              className="h-12 rounded-2xl bg-primary px-5 font-extrabold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-primary-dark"
            >
              بحث
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs leading-6 text-muted">
          تتبّع فقط المنتجات التي لديها سعر مقرّر — المنتجات بلا سعر ({"[السعر]"}) لا تظهر ضمن تصفية النطاق السعري.
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href="/products"
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              !hasFilters ? "bg-primary text-white" : "bg-bg text-muted hover:text-primary"
            }`}
          >
            الكل
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.id}`}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                category === c.id ? "bg-primary text-white" : "bg-bg text-muted hover:text-primary"
              }`}
            >
              {c.name}
            </Link>
          ))}
          {hasFilters && (
            <Link
              href="/products"
              className="inline-flex items-center gap-1 rounded-full bg-bg px-4 py-2 text-xs font-bold text-muted hover:text-primary"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              إعادة التعيين
            </Link>
          )}
        </div>
      </form>

      {filtered.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center rounded-[2rem] border border-dashed border-line bg-white p-10 text-center">
          <PackageOpen className="h-12 w-12 text-primary/50" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-extrabold text-ink">لا توجد منتجات مطابقة</h2>
          <p className="mt-1 text-muted">جرّب تغيير البحث أو تصفية القسم.</p>
          <Link
            href="/products"
            className="mt-5 inline-flex h-12 items-center rounded-full bg-primary px-6 font-extrabold text-white hover:bg-primary-dark"
          >
            عرض جميع المنتجات
          </Link>
        </div>
      )}
    </div>
  );
}
