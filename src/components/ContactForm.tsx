"use client";

import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setErrors({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus("success");
        setName("");
        setEmail("");
        setMessage("");
      } else {
        setStatus("error");
        setErrors(data.errors ?? { general: data.error ?? "تعذّر إرسال الرسالة" });
      }
    } catch {
      setStatus("error");
      setErrors({ general: "تعذّر الاتصال بالخادم" });
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-3xl border border-primary/30 bg-primary-light/60 p-8 text-center">
        <p className="text-xl font-black text-primary-dark">تم إرسال رسالتك بنجاح</p>
        <p className="mt-2 text-sm text-muted">سنرد على رسالتك عبر [البريد الإلكتروني].</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 rounded-full border border-primary px-6 py-2.5 text-sm font-extrabold text-primary hover:bg-primary hover:text-white"
        >
          إرسال رسالة أخرى
        </button>
      </div>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-2xl border border-line bg-bg px-4 py-3.5 text-ink outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {errors.general && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{errors.general}</p>}
      <div>
        <label htmlFor="contact-name" className="block text-sm font-bold text-ink">الاسم</label>
        <input id="contact-name" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="[الاسم]" />
        {errors.name && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.name}</p>}
      </div>
      <div>
        <label htmlFor="contact-email" className="block text-sm font-bold text-ink">البريد الإلكتروني</label>
        <input id="contact-email" type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputClass} text-right`} placeholder="[البريد الإلكتروني]" />
        {errors.email && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.email}</p>}
      </div>
      <div>
        <label htmlFor="contact-message" className="block text-sm font-bold text-ink">الرسالة</label>
        <textarea id="contact-message" required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} className={inputClass} placeholder="[نص الرسالة]" />
        {errors.message && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{errors.message}</p>}
      </div>
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex h-14 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
      >
        {status === "loading" ? "جارٍ الإرسال..." : "إرسال الرسالة"}
      </button>
    </form>
  );
}
