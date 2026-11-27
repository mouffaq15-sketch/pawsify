"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart, Package, MapPin, CreditCard, ArrowLeft, CircleCheck, AlertCircle,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPrice } from "@/lib/utils";
import { GOVERNORATES } from "@/lib/constants";
import type { ShippingZone } from "@/db/schema";

export function CheckoutForm({
  zones,
  productAvailability = {},
}: {
  zones: ShippingZone[];
  productAvailability?: Record<string, { available: boolean; name: string }>;
}) {
  const router = useRouter();
  const { items, subtotal, loaded, clear } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [governorate, setGovernorate] = useState("");
  const [area, setArea] = useState("");
  const [landmark, setLandmark] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  const unavailableItems = items.filter((i) => productAvailability[i.slug]?.available !== true);

  const zone = zones.find((z) => z.governorate === governorate) ?? null;
  const shippingCost = zone?.cost ?? null;
  const total = subtotal === null || shippingCost === null ? null : subtotal + shippingCost;

  const inputClass =
    "mt-2 h-13 w-full rounded-2xl border border-line bg-bg px-4 py-3.5 text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (items.length === 0) {
      setErrors({ items: "السلة فارغة — أضِف منتجات أولاً" });
      return;
    }
    const unavailable = items.find((i) => productAvailability[i.slug]?.available !== true);
    if (unavailable) {
      setErrors({ items: `المنتج «${unavailable.name}» نفذ مخزونه — لا يمكن إتمام الطلب` });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          governorate,
          area,
          landmark,
          paymentMethod: paymentMethod || "غير محدد",
          notes,
          items: items.map((i) => ({
            slug: i.slug,
            name: i.name,
            size: i.size,
            unitPrice: i.unitPrice,
            qty: i.qty,
          })),
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrderNumber(data.orderNumber);
        clear();
      } else {
        setErrors(data.errors ?? { general: data.error ?? "تعذّر تأكيد الطلب" });
      }
    } catch {
      setErrors({ general: "تعذّر الاتصال بالخادم" });
    } finally {
      setSubmitting(false);
    }
  };

  if (orderNumber) {
    return (
      <div className="mx-auto max-w-2xl rounded-[2.5rem] border border-primary/30 bg-white p-10 text-center">
        <CircleCheck className="mx-auto h-16 w-16 text-primary" aria-hidden="true" />
        <h1 className="mt-5 text-3xl font-black text-ink">تم استلام طلبك بنجاح</h1>
        <p className="mt-3 leading-8 text-muted">
          رقم الطلب: <span className="font-extrabold text-primary">{orderNumber}</span>
        </p>
        <p className="mt-2 leading-8 text-muted">
          سنتواصل معك عبر [رقم الهاتف] لتأكيد تفاصيل الشحن والدفع.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 font-extrabold text-white hover:bg-primary-dark"
          >
            العودة للرئيسية
          </button>
          <button
            type="button"
            onClick={() => router.push("/products")}
            className="inline-flex h-13 items-center gap-2 rounded-full border border-primary px-7 font-extrabold text-primary hover:bg-primary hover:text-white"
          >
            متابعة التسوق
          </button>
        </div>
      </div>
    );
  }

  if (!loaded) {
    return <div className="mx-auto max-w-7xl px-4 py-20 text-center text-muted">جارٍ التحميل...</div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <h1 className="text-3xl font-black text-ink lg:text-4xl">إتمام الشراء</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        {/* Form */}
        <form onSubmit={submit} noValidate className="rounded-3xl border border-line bg-white p-6 lg:col-span-3 lg:p-8">
          {errors.general && (
            <p role="alert" className="mb-5 flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
              <AlertCircle className="h-5 w-5" /> {errors.general}
            </p>
          )}
          {errors.items && (
            <p role="alert" className="mb-5 flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
              <AlertCircle className="h-5 w-5" /> {errors.items}
            </p>
          )}

          <h2 className="flex items-center gap-2 text-lg font-black text-ink">
            <MapPin className="h-5 w-5 text-primary" aria-hidden="true" />
            عنوان التوصيل
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="checkout-name" className="block text-sm font-bold text-ink">الاسم</label>
              <input id="checkout-name" required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className={inputClass} placeholder="[الاسم]" />
              {errors.customerName && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.customerName}</p>}
            </div>
            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-bold text-ink">الهاتف</label>
              <input id="checkout-phone" required dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${inputClass} text-right`} placeholder="[رقم الهاتف]" />
              {errors.phone && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="checkout-governorate" className="block text-sm font-bold text-ink">المحافظة</label>
              <select id="checkout-governorate" required value={governorate} onChange={(e) => setGovernorate(e.target.value)} className={inputClass}>
                <option value="">اختر المحافظة</option>
                {GOVERNORATES.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              {errors.governorate && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.governorate}</p>}
            </div>
            <div>
              <label htmlFor="checkout-area" className="block text-sm font-bold text-ink">المنطقة</label>
              <input id="checkout-area" value={area} onChange={(e) => setArea(e.target.value)} className={inputClass} placeholder="[المنطقة]" />
            </div>
            <div>
              <label htmlFor="checkout-landmark" className="block text-sm font-bold text-ink">أقرب نقطة دالة</label>
              <input id="checkout-landmark" value={landmark} onChange={(e) => setLandmark(e.target.value)} className={inputClass} placeholder="[أقرب نقطة دالة]" />
            </div>
          </div>

          {/* Shipping info */}
          {governorate && (
            <div className="mt-5 rounded-2xl border border-primary-light bg-primary-light/50 p-4">
              <p className="flex items-center gap-2 text-sm font-extrabold text-primary-dark">
                <MapPin className="h-4 w-4" />
                التوصيل إلى {governorate}
              </p>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-muted">تكلفة التوصيل</dt>
                  <dd className="mt-0.5 font-extrabold text-ink">{shippingCost === null ? "[تكلفة التوصيل]" : formatPrice(shippingCost)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">مدة التوصيل</dt>
                  <dd className="mt-0.5 font-extrabold text-ink">{zone?.duration || "[مدة التوصيل]"}</dd>
                </div>
              </dl>
            </div>
          )}

          {/* Payment */}
          <h2 className="mt-8 flex items-center gap-2 text-lg font-black text-ink">
            <CreditCard className="h-5 w-5 text-primary" aria-hidden="true" />
            طريقة الدفع
          </h2>
          <div className="mt-4 rounded-2xl border border-line bg-bg p-4">
            <p className="text-sm font-bold text-ink">[طرق الدفع]</p>
            <p className="mt-1 text-xs leading-6 text-muted">
              سيتم تفعيل خيارات الدفع قبل تفعيل الطلب — يرجى إتمام التواصل مع فريق التسليم لتأكيد الدفع.
            </p>
          </div>
          <div className="mt-4">
            <label htmlFor="checkout-notes" className="block text-sm font-bold text-ink">ملاحظات على الطلب (اختياري)</label>
            <textarea id="checkout-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="[ملاحظات]" />
          </div>

          {unavailableItems.length > 0 && (
            <p role="alert" className="my-4 flex items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
              <AlertCircle className="h-5 w-5 shrink-0" />
              لا يمكن إتمام الطلب: {unavailableItems.map((i) => i.name).join("، ")} — نفذ مخزونه
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || items.length === 0 || unavailableItems.length > 0}
            className="mt-7 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-extrabold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
          >
            {submitting ? "جارٍ تأكيد الطلب..." : "تأكيد الطلب"}
            <ArrowLeft className="h-5 w-5" />
          </button>

          <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs leading-6 text-muted">
            <ShoppingCart className="h-4 w-4" />
            لن يتم شحن طلبك حتى يتم التأكد من جميع التفاصيل.
          </p>
        </form>

        {/* Summary */}
        <aside className="lg:col-span-2">
          <div className="rounded-3xl border border-line bg-white p-6 lg:sticky lg:top-28">
            <h2 className="flex items-center gap-2 text-lg font-black text-ink">
              <Package className="h-5 w-5 text-primary" />
              ملخص الطلب
            </h2>

            {items.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-bg px-4 py-6 text-center text-sm text-muted">
                السلة فارغة —{" "}
                <Link href="/products" className="font-extrabold text-primary underline-offset-4 hover:underline">
                  تسوّق الآن
                </Link>
              </p>
            ) : (
              <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pl-1">
                {items.map((item) => (
                  <li key={`${item.slug}-${item.size ?? ""}`} className="flex items-center gap-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-primary-light">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-primary">
                          {item.name.slice(0, 2)}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                      <p className="text-xs text-muted">
                        {item.size ? `${item.size} — ` : ""}× {item.qty.toLocaleString("ar-EG")}
                      </p>
                    </div>
                    <span className="text-sm font-extrabold text-primary">
                      {item.unitPrice === null ? "[السعر]" : formatPrice(item.unitPrice * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted">المجموع الفرعي</dt>
                <dd className="font-bold text-ink">{subtotal === null ? "[السعر]" : formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">تكلفة التوصيل</dt>
                <dd className="font-bold text-ink">{governorate ? (shippingCost === null ? "[تكلفة التوصيل]" : formatPrice(shippingCost)) : "اختر المحافظة"}</dd>
              </div>
            </dl>

            <div className="mt-3 flex items-center justify-between border-t border-line pt-4">
              <span className="font-bold text-ink">المجموع الإجمالي</span>
              <span className="text-2xl font-black text-primary">{total === null ? "[السعر]" : formatPrice(total)}</span>
            </div>

            <p className="mt-4 rounded-2xl bg-primary-light/50 p-3 text-center text-xs leading-6 text-muted">
              [طرق الدفع] — لن تتم تأكيد الطلب وضمان الشحن قبل تحديد طريقة الدفع.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
