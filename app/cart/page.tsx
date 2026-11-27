"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ShoppingCart, Trash2, Minus, Plus, ArrowLeft, Package, AlertTriangle } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { Paw } from "@/components/Paw";

export default function CartPage() {
  const router = useRouter();
  const { items, count, subtotal, loaded, removeItem, setQty, clear } = useCart();
  const [validation, setValidation] = useState<{ key: string; unavailable: string[]; error: boolean }>({
    key: "", unavailable: [], error: false,
  });
  const cartKey = [...new Set(items.map((i) => i.slug))].sort().join("|");
  const checked = loaded && validation.key === cartKey;
  const unavailableNames = checked
    ? items.filter((i) => validation.unavailable.includes(i.slug)).map((i) => i.name)
    : [];

  useEffect(() => {
    if (!loaded || !cartKey) return;
    const controller = new AbortController();
    const params = new URLSearchParams();
    for (const slug of cartKey.split("|")) params.append("slug", slug);
    fetch(`/api/products?${params}`, { signal: controller.signal, cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("تعذّر التحقق من المنتجات");
        return r.json() as Promise<Array<{ slug: string; available: boolean }>>;
      })
      .then((all) => {
        if (controller.signal.aborted) return;
        const map = new Map(all.map((p) => [p.slug, p.available]));
        setValidation({ key: cartKey, unavailable: cartKey.split("|").filter((s) => map.get(s) !== true), error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setValidation({ key: cartKey, unavailable: [], error: true });
      });
    return () => controller.abort();
  }, [loaded, cartKey]);

  if (!loaded) {
    return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted">جارٍ تحميل السلة...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-black text-ink lg:text-4xl">السلة</h1>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-[2rem] border border-dashed border-line bg-white p-12 text-center">
          <ShoppingCart className="h-14 w-14 text-primary/50" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-extrabold text-ink">السلة فارغة</h2>
          <p className="mt-2 text-muted">لا توجد منتجات في السلة بعد — تصفح المتجر وابدأ التسوق.</p>
          <Link
            href="/products"
            className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-primary px-8 font-extrabold text-white transition-colors hover:bg-primary-dark"
          >
            <ArrowLeft className="h-5 w-5" />
            تسوّق الآن
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.slug}-${item.size ?? ""}`}
                className="flex flex-col gap-4 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-center"
              >
                <Link href={`/products/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-primary-light" aria-label={item.name}>
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  ) : (
                    <Paw className="absolute inset-0 m-auto h-10 w-10 text-primary/50" />
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.slug}`} className="font-extrabold text-ink hover:text-primary">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-muted">
                    {item.size ? `الحجم: ${item.size}` : "الحجم: غير محدد"}
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-primary">
                    {formatPrice(item.unitPrice)}
                    {item.unitPrice !== null && <span className="text-muted font-normal"> / وحدة</span>}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex h-11 items-center rounded-2xl border border-line">
                    <button
                      type="button"
                      aria-label="تقليل الكمية"
                      onClick={() => setQty(item.slug, item.size, item.qty - 1)}
                      className="flex h-full w-10 items-center justify-center rounded-r-2xl hover:bg-bg"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center font-extrabold" aria-live="polite">{item.qty.toLocaleString("ar-EG")}</span>
                    <button
                      type="button"
                      aria-label="زيادة الكمية"
                      onClick={() => setQty(item.slug, item.size, item.qty + 1)}
                      className="flex h-full w-10 items-center justify-center rounded-l-2xl hover:bg-bg"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="min-w-20 text-end text-base font-extrabold text-ink">
                    {item.unitPrice === null ? "[السعر]" : formatPrice(item.unitPrice * item.qty)}
                  </span>
                  <button
                    type="button"
                    aria-label="حذف من السلة"
                    onClick={() => removeItem(item.slug, item.size)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={clear}
              className="text-sm font-bold text-muted underline-offset-4 hover:text-red-600 hover:underline"
            >
              تفريغ السلة
            </button>
          </div>

          {/* Summary */}
          <aside className="h-fit rounded-3xl border border-line bg-white p-6 lg:sticky lg:top-28">
            <h2 className="flex items-center gap-2 text-lg font-black text-ink">
              <Package className="h-5 w-5 text-primary" />
              ملخص الطلب
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">المنتجات</dt>
                <dd className="font-bold text-ink">{count.toLocaleString("ar-EG")} وحدة</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">المجموع الفرعي</dt>
                <dd className="font-extrabold text-primary">{subtotal === null ? "[السعر]" : formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">تكلفة التوصيل</dt>
                <dd className="font-bold text-muted">يُحسب عند إتمام الشراء</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
              <span className="font-bold text-ink">المجموع الإجمالي</span>
              <span className="text-2xl font-black text-primary">{subtotal === null ? "[السعر]" : formatPrice(subtotal)}</span>
            </div>
            {checked && (validation.error || unavailableNames.length > 0) && (
              <p role="alert" className="mt-4 flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                <AlertTriangle className="h-5 w-5 shrink-0" />
                {validation.error ? "تعذّر التحقق من المنتجات. حدّث الصفحة وحاول مجددًا." : `لا يمكن إتمام الطلب — غير متوفر: ${unavailableNames.join("، ")}`}
              </p>
            )}
            <button
              type="button"
              onClick={() => router.push("/checkout")}
              disabled={!checked || validation.error || unavailableNames.length > 0}
              className="mt-6 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-extrabold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70"
            >
              {!checked ? "جارٍ التحقق من المنتجات..." : "إتمام الشراء"}
              <ArrowLeft className="h-5 w-5" />
            </button>
            <p className="mt-3 text-center text-xs leading-6 text-muted">
              تكلفة التوصيل تعتمد على المحافظة — تُحسب عند إتمام الشراء.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
