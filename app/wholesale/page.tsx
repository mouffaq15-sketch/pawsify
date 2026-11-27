import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Package, Tag, Truck, UserCircle2, FileText, Boxes } from "lucide-react";
import { WholesaleForm } from "@/components/WholesaleForm";

export const metadata: Metadata = {
  title: "برنامج الجملة",
  description: "اطلب طعام القطط بالجملة بأسعار خاصة للمتاجر والعيادات البيطرية والموزعين.",
};

const ADVANTAGES = [
  { icon: Tag, title: "أسعار خاصة", desc: "[وصف الخصم حسب الكمية]" },
  { icon: Truck, title: "شحن مخصص", desc: "[شروط الشحن للطلبات الكبيرة]" },
  { icon: UserCircle2, title: "مسؤول حساب", desc: "[وصف خدمة المتابعة]" },
  { icon: FileText, title: "فواتير رسمية", desc: "[وصف الفوترة وشروط الدفع]" },
];

const TIERS = [
  { name: "الأولى", qty: "[الكمية]", price: "[السعر]", discount: "[النسبة]" },
  { name: "الثانية", qty: "[الكمية]", price: "[السعر]", discount: "[النسبة]" },
  { name: "الثالثة", qty: "[الكمية]", price: "[السعر]", discount: "[النسبة]" },
];

const STEPS = [
  { n: "١", title: "أرسل طلبك", desc: "املأ النموذج بالمنتجات والكميات." },
  { n: "٢", title: "استلم عرض السعر", desc: "[المدة المتوقعة للرد]" },
  { n: "٣", title: "ادفع واستلم", desc: "[طرق الدفع والتسليم]" },
];

export default function WholesalePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* Hero */}
      <section className="overflow-hidden rounded-[2.5rem] bg-primary-light lg:p-0">
        <div className="grid items-center gap-8 p-6 lg:grid-cols-2 lg:p-14">
          <div className="order-2 text-center lg:order-1 lg:text-right">
            <span className="inline-flex rounded-full bg-white px-4 py-2 text-xs font-bold text-primary-dark shadow-sm">
              للمتاجر والعيادات البيطرية والموزعين
            </span>
            <h1 className="mt-5 text-3xl font-black leading-snug text-ink lg:text-5xl lg:leading-[1.2]">
              اطلب طعام القطط بالجملة بأسعار خاصة
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-muted lg:mx-0">
              [جملة تشرح برنامج الجملة: لمن هو، وما الحد الأدنى للطلب]
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <a
                href="#quote-form"
                className="inline-flex h-14 items-center gap-2 rounded-full bg-primary px-8 text-lg font-extrabold text-white transition-colors hover:bg-primary-dark"
              >
                اطلب عرض سعر
                <ArrowLeft className="h-5 w-5" />
              </a>
              <a
                href="#tiers"
                className="inline-flex h-14 items-center rounded-full border-2 border-primary/30 bg-white px-8 text-lg font-extrabold text-primary transition-colors hover:border-primary"
              >
                شرائح الأسعار
              </a>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <div className="relative overflow-hidden rounded-[2rem] bg-white p-4 shadow-xl shadow-primary/10 ring-1 ring-primary-light">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wholesale-boxes.png"
                alt="طرد منتجات الجملة"
                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              />
              <div className="flex items-center justify-center gap-2 rounded-2xl bg-primary-light/60 py-3 text-sm font-bold text-primary-dark">
                <Boxes className="h-5 w-5" />
                [صورة: مستودع أو طرد المنتجات]
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="mt-14" aria-labelledby="advantages-heading">
        <h2 id="advantages-heading" className="text-center text-2xl font-black text-ink lg:text-3xl">
          مزايا الشراء بالجملة
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-3xl border border-line bg-white p-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Tiers */}
      <section id="tiers" className="mt-14 scroll-mt-28" aria-labelledby="tiers-heading">
        <h2 id="tiers-heading" className="text-center text-2xl font-black text-ink lg:text-3xl">
          شرائح أسعار الجملة
        </h2>
        <div className="mt-8 overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="w-full min-w-[40rem] text-right">
            <thead>
              <tr className="bg-primary-light text-sm font-extrabold text-primary-dark">
                <th scope="col" className="px-6 py-4">الشريحة</th>
                <th scope="col" className="px-6 py-4">الكمية</th>
                <th scope="col" className="px-6 py-4">سعر الوحدة</th>
                <th scope="col" className="px-6 py-4">الخصم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {TIERS.map((t) => (
                <tr key={t.name} className="text-sm">
                  <th scope="row" className="px-6 py-5 text-base font-extrabold text-ink">{t.name}</th>
                  <td className="px-6 py-5 text-muted">{t.qty}</td>
                  <td className="px-6 py-5 font-bold text-ink">{t.price}</td>
                  <td className="px-6 py-5 text-primary font-extrabold">{t.discount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-center text-sm text-muted">
          [أمثلة شرائح — تُطرح بالتنسيق الفعلي عند تحديد الأسعار]
        </p>
      </section>

      {/* Steps */}
      <section className="mt-14" aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="text-center text-2xl font-black text-ink lg:text-3xl">
          كيف يتم الطلب؟
        </h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.n} className="flex flex-col items-center rounded-3xl border border-line bg-white p-6 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-black text-white">
                {step.n}
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Quote form */}
      <section id="quote-form" className="mt-14 scroll-mt-28 rounded-[2rem] border border-line bg-white p-6 lg:p-10" aria-labelledby="quote-heading">
        <div className="text-center">
          <h2 id="quote-heading" className="text-2xl font-black text-ink lg:text-3xl">
            اطلب عرض سعر
          </h2>
          <p className="mt-2 text-muted">املأ البيانات وستتواصل معك فريق المبيعات — [مدة الرد]</p>
        </div>
        <div className="mx-auto mt-8 max-w-3xl">
          <WholesaleForm />
        </div>
      </section>

      {/* CTA */}
      <section className="mt-14 flex flex-col items-center rounded-[2.5rem] bg-primary px-6 py-12 text-center text-white">
        <Package className="h-10 w-10" aria-hidden="true" />
        <h2 className="mt-4 text-2xl font-black">أو تسوق بالمفرد</h2>
        <p className="mt-2 max-w-xl text-white/85">
          [نص دعوة للتصفّح بسعر الفرد — تصفّح القائمة أو أضف للسلة]
        </p>
        <Link href="/products" className="mt-6 inline-flex h-13 items-center gap-2 rounded-full bg-white px-8 font-extrabold text-primary transition-transform hover:-translate-y-0.5">
          تصفّح القائمة
          <ArrowLeft className="h-5 w-5" />
        </Link>
      </section>
    </div>
  );
}
