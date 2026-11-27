"use client";

import { useState } from "react";
import { Mail, CheckCircle2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("success");
        setEmail("");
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
        <CheckCircle2 className="h-6 w-6" />
        تم الاشتراك بنجاح — شكراً لانضمامك!
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">
          البريد الإلكتروني
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="بريدك الإلكتروني"
          dir="ltr"
          className="h-14 flex-1 rounded-2xl border-0 bg-white px-5 text-center text-ink outline-none placeholder:text-muted focus:ring-4 focus:ring-white/40"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-white px-8 font-extrabold text-primary transition-colors hover:bg-primary-light disabled:opacity-60"
        >
          <Mail className="h-5 w-5" />
          {status === "loading" ? "جارٍ الإرسال..." : "اشترك"}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-bold text-amber-100">
          {error}
        </p>
      )}
    </form>
  );
}
