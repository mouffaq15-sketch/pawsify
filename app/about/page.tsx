import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ContactForm } from "@/components/ContactForm";
import { GOVERNORATES } from "@/lib/constants";
import { MapPin, Phone, Mail, Globe } from "lucide-react";
import { Paw } from "@/components/Paw";

export const metadata: Metadata = {
  title: "من نحن وتواصل معنا",
  description: "تعرّف على Pawsify وتواصل معنا عبر [رقم الهاتف] أو [البريد الإلكتروني].",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-[2.5rem] bg-primary-light lg:px-10 lg:py-12">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="order-2 text-center lg:order-1 lg:text-right">
            <Logo />
            <h1 className="mt-5 text-3xl font-black leading-snug text-ink lg:text-4xl lg:leading-snug">
              من نحن
            </h1>
            <p className="mt-4 leading-8 text-muted">
              [جملة تعريفية عن Pawsify ومهمتها]
            </p>
            <p className="mt-3 leading-8 text-muted">
              [رؤيتنا ورسالتنا — اتجاه طويل حول طعام القطط في العراق]
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                href="/products"
                className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-extrabold text-white transition-colors hover:bg-primary-dark"
              >
                تسوق الآن
              </Link>
              <Link
                href="/wholesale"
                className="inline-flex h-12 items-center rounded-full border-2 border-primary/30 bg-white px-7 font-extrabold text-primary transition-colors hover:border-primary"
              >
                برنامج الجملة
              </Link>
            </div>
          </div>
          <div className="order-1 flex justify-center lg:order-2">
            <div className="relative w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-xl shadow-primary/10 ring-1 ring-primary-light">
              <Paw className="mx-auto h-24 w-24 text-primary/40" />
              <p className="mt-4 text-center text-sm font-bold text-muted">
                [صورة تعريفية عن Pawsify]
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact details + form */}
      <div className="mt-14 grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-2" aria-labelledby="contact-info-heading">
          <div className="rounded-3xl border border-line bg-white p-7">
            <h2 id="contact-info-heading" className="text-2xl font-black text-ink">تواصل معنا</h2>
            <ul className="mt-6 space-y-5">
              <li className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-muted">الهاتف</span>
                  <span className="mt-0.5 block text-base font-extrabold text-ink" dir="ltr">[رقم الهاتف]</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-muted">البريد الإلكتروني</span>
                  <span className="mt-0.5 block text-base font-extrabold text-ink" dir="ltr">[البريد الإلكتروني]</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-muted">العنوان</span>
                  <span className="mt-0.5 block text-base font-extrabold text-ink">[العنوان]</span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
                  <Globe className="h-5 w-5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold text-muted">ساعات العمل</span>
                  <span className="mt-0.5 block text-base font-extrabold text-ink">[ساعات العمل]</span>
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 rounded-3xl border border-line bg-white p-7">
            <h2 className="text-lg font-black text-ink">دول التوصيل</h2>
            <p className="mt-1 text-sm text-muted">نتوصيل إلى جميع محافظات العراق:</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {GOVERNORATES.map((g) => (
                <li key={g} className="rounded-full bg-primary-light px-3 py-1.5 text-xs font-bold text-primary-dark">
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lg:col-span-3" aria-labelledby="contact-form-heading">
          <div className="rounded-3xl border border-line bg-white p-7">
            <h2 id="contact-form-heading" className="text-2xl font-black text-ink">أرسل لنا رسالة</h2>
            <p className="mt-2 text-sm leading-7 text-muted">
              [نموذج التواصل — نرد في أقرب وقت]
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
