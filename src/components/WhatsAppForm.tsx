"use client";

import { useState } from "react";
import { MessageCircle, CheckCircle2 } from "lucide-react";

export function WhatsAppForm() {
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, website }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("success");
        setPhone("");
      } else {
        setStatus("error");
        setError(data.error ?? "تعذّر الاشتراك");
      }
    } catch {
      setStatus("error");
      setError("تعذّر الاتصال بالخادم");
    }
  };

  if (status === "success") {
    return (
      <div className="flex items-center justify-center gap-2 rounded-2xl bg-white/15 px-6 py-4 text-center font-bold text-white">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        تم تسجيل رقمك — ستصلك العروض والإضافات الجديدة على واتساب
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="whatsapp-phone" className="sr-only">رقم الواتساب</label>
        <input
          id="whatsapp-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="07XXXXXXXXX"
          className="h-14 flex-1 rounded-2xl border-0 bg-white px-5 text-center text-ink outline-none placeholder:text-muted focus:ring-4 focus:ring-white/40"
        />
        {/* honeypot: مخفي عن الزبائن */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-white px-8 font-extrabold text-primary transition-colors hover:bg-primary-light disabled:opacity-60"
        >
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          {status === "loading" ? "جارٍ الإرسال..." : "وصّلني العروض"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-bold text-amber-100">{error}</p>
      )}
      <p className="mt-3 text-xs leading-6 text-white/80">
        بإدخال رقمك توافق على استلام العروض والإضافات الجديدة على واتساب. لا نطلب أي رمز تأكيد.
      </p>
    </form>
  );
}
