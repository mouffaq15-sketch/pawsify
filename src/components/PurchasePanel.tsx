"use client";

import { useState } from "react";
import { ShoppingCart, Minus, Plus, Check, Truck, CreditCard, RotateCcw, Package2, Box, Ban } from "lucide-react";
import type { Product } from "@/db/schema";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";

export function PurchasePanel({ product }: { product: Product }) {
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ["الصغير", "المتوسط", "الكبير"];
  const [size, setSize] = useState<string>(sizes[Math.min(1, sizes.length - 1)]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const available = product.available !== false;
  const priced = product.price !== null;
  const canBuy = available && priced;

  const add = () => {
    if (!canBuy) return;
    addItem(
      {
        slug: product.slug,
        name: product.name,
        size,
        unitPrice: product.price,
        image: product.imageUrl,
      },
      qty,
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div>
      <div className="flex items-baseline gap-3">
        <p className="text-3xl font-black text-primary">{formatPrice(product.price)}</p>
      </div>

      <h3 className="mt-6 text-base font-extrabold text-ink">اختر الحجم</h3>
      <div className="mt-3 flex flex-wrap gap-3" role="radiogroup" aria-label="الحجم">
        {sizes.map((s) => {
          const selected = size === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-disabled={!available}
              disabled={!available}
              onClick={() => setSize(s)}
              className={`rounded-2xl border-2 px-5 py-2.5 text-sm font-bold transition-all focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-40 ${
                selected
                  ? "border-primary bg-primary-light text-primary-dark"
                  : "border-line bg-white text-ink hover:border-primary/50"
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="inline-flex h-14 items-center rounded-2xl border border-line bg-white">
          <button
            type="button"
            aria-label="تقليل الكمية"
            disabled={!available}
            onClick={() => setQty((v) => Math.max(1, v - 1))}
            className="flex h-full w-12 items-center justify-center rounded-r-2xl text-ink transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="h-5 w-5" />
          </button>
          <span className="min-w-10 text-center text-xl font-extrabold text-ink" aria-live="polite">
            {qty.toLocaleString("ar-EG")}
          </span>
          <button
            type="button"
            aria-label="زيادة الكمية"
            disabled={!available}
            onClick={() => setQty((v) => Math.min(99, v + 1))}
            className="flex h-full w-12 items-center justify-center rounded-l-2xl text-ink transition-colors hover:bg-bg disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={add}
          disabled={!canBuy}
          className={`inline-flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl px-8 text-lg font-extrabold text-white transition-all focus-visible:outline-2 focus-visible:outline-primary-dark disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 ${
            added ? "bg-primary-dark" : "bg-primary hover:bg-primary-dark hover:-translate-y-0.5"
          }`}
        >
          {!available ? (
            <>
              <Ban className="h-6 w-6" /> نفذ المخزون
            </>
          ) : !priced ? (
            <>
              <Ban className="h-6 w-6" /> السعر غير محدد
            </>
          ) : added ? (
            <>
              <Check className="h-6 w-6" /> تمت الإضافة إلى السلة
            </>
          ) : (
            <>
              <ShoppingCart className="h-5 w-5" /> أضِف إلى السلة
            </>
          )}
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { icon: Truck, label: "توصيل", value: "[مدة وتكلفة التوصيل]" },
          { icon: CreditCard, label: "الدفع", value: "[طرق الدفع المتاحة]" },
          { icon: RotateCcw, label: "الاسترجاع", value: "[سياسة الاسترجاع]" },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-2xl border border-line bg-white px-4 py-4 text-center">
            <Icon className="mx-auto h-6 w-6 text-primary" aria-hidden="true" />
            <p className="mt-2 text-sm font-extrabold text-ink">{label}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-sm text-muted">
        <div className="flex items-center gap-2 rounded-2xl bg-primary-light/50 px-4 py-3">
          <Package2 className="h-5 w-5 text-primary" />
          {!available ? "نفذ المخزون" : product.stock > 0 ? `المخزون: ${product.stock.toLocaleString("ar-EG")} قطعة` : "متوفر"}
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-primary-light/50 px-4 py-3">
          <Box className="h-5 w-5 text-primary" />
          الحد الأدنى للطلب: [الحد الأدنى]
        </div>
      </div>
    </div>
  );
}
