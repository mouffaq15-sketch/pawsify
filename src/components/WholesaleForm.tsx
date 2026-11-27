"use client";

import { useState } from "react";

export function WholesaleForm() {
  const [storeName, setStoreName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [quantity, setQuantity] = useState("");
  const [details, setDetails] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrors({});
    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeName, contactPerson, phone, email, quantity, details }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("success");
        setStoreName("");
        setContactPerson("");
        setPhone("");
        setEmail("");
        setQuantity("");
        setDetails("");
      } else {
        setStatus("error");
        setErrors(data.errors ?? { general: data.error ?? "تعذّر إرسال الطلب" });
      }
    } catch {
      setStatus("error");
      setErrors({ general: "تعذّر الاتصال بالخادم" });
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-primary/30 bg-primary-light/60 p-8 text-center">
        <p className="text-xl font-black text-primary-dark">تم إرسال طلبك بنجاح</p>
        <p className="mt-2 text-sm leading-7 text-muted">
          وصل طلب عرض السعر إلى المتجر. سيتواصل فريق المبيعات معك عبر [رقم الهاتف] · [البريد الإلكتروني] خلال [مدة الرد].
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 rounded-full border border-primary px-6 py-2.5 text-sm font-extrabold text-primary hover:bg-primary hover:text-white"
        >
          إرسال طلب آخر
        </button>
      </div>
    );
  }

  const inputClass =
    "h-13 w-full rounded-2xl border border-line bg-bg px-4 py-3.5 text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      {errors.general && <p role="alert" className="sm:col-span-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{errors.general}</p>}

      <div>
        <label htmlFor="wholesale-store" className="block text-sm font-bold text-ink">اسم المتجر أو الشركة</label>
        <input id="wholesale-store" required value={storeName} onChange={(e) => setStoreName(e.target.value)} className={`${inputClass} mt-2`} placeholder="[اسم المتجر أو الشركة]" />
        {errors.storeName && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.storeName}</p>}
      </div>

      <div>
        <label htmlFor="wholesale-person" className="block text-sm font-bold text-ink">اسم المسؤول</label>
        <input id="wholesale-person" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className={`${inputClass} mt-2`} placeholder="[اسم المسؤول]" />
      </div>

      <div>
        <label htmlFor="wholesale-phone" className="block text-sm font-bold text-ink">رقم الهاتف</label>
        <input id="wholesale-phone" required dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${inputClass} mt-2 text-right`} placeholder="[رقم الهاتف]" />
        {errors.phone && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="wholesale-email" className="block text-sm font-bold text-ink">البريد الإلكتروني</label>
        <input id="wholesale-email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} mt-2 text-right`} placeholder="[البريد الإلكتروني]" />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="wholesale-qty" className="block text-sm font-bold text-ink">الكمية التقريبية</label>
        <input id="wholesale-qty" required value={quantity} onChange={(e) => setQuantity(e.target.value)} className={`${inputClass} mt-2`} placeholder="[الكمية التقريبية]" />
        {errors.quantity && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.quantity}</p>}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="wholesale-details" className="block text-sm font-bold text-ink">تفاصيل الطلب</label>
        <textarea id="wholesale-details" required rows={4} value={details} onChange={(e) => setDetails(e.target.value)} className="mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3.5 text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="[تفاصيل الطلب: المنتجات المطلوبة، نطاق الكمية، موعد التسليم...]" />
        {errors.details && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.details}</p>}
      </div>

      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary text-lg font-extrabold text-white transition-colors hover:bg-primary-dark disabled:opacity-60 sm:w-auto sm:px-12"
        >
          {status === "loading" ? "جارٍ إرسال الطلب..." : "إرسال الطلب"}
        </button>
      </div>
    </form>
  );
}
