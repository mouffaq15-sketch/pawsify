import Link from "next/link";
import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { ArrowLeft, Sparkles, Package, Soup, Heart, Boxes, ShieldCheck, Truck, HeartHandshake } from "lucide-react";
import { db } from "@/db";
import { products } from "@/db/schema";
import { CATEGORIES } from "@/lib/constants";
import { ProductCard } from "@/components/ProductCard";
import { NewsletterForm } from "@/components/NewsletterForm";
import { WhatsAppForm } from "@/components/WhatsAppForm";

export const dynamic = "force-dynamic";


export const metadata: Metadata = {
  title: "الرئيسية",
  description:
    "متجر Pawsify لبيع طعام ومستلزمات القطط مع توصيل إلى جميع محافظات العراق.",
};

const CATEGORY_ICONS: Record<string, typeof Package> = {
  dry: Package,
  wet: Soup,
  treats: Heart,
  supplies: Boxes,
};

export default async function HomePage() {
  const featuredRows = await db
    .select()
    .from(products)
    .where(and(eq(products.featured, true), eq(products.available, true)))
    .limit(4);
  const featured =
    featuredRows.length > 0
      ? featuredRows
      : await db.select().from(products).where(eq(products.available, true)).limit(4);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
      {/* Hero */}
      <section className="mt-6 rounded-[2.5rem] bg-primary-light px-6 py-10 lg:px-14 lg:py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 text-center lg:order-1 lg:text-right">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-primary-dark shadow-sm">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              متجر طعام القطط
            </span>
            <h1 className="text-balance mt-5 text-4xl font-black leading-[1.18] text-ink lg:text-6xl lg:leading-[1.15]">
              غذاء يُحبّه قطك،
              <br />
              وراحة بال تستحقّها
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-muted lg:mx-0">
              متجر متخصص بالقطط فقط: طعام ومستلزمات مختارة بعناية لتناسب قطتك، مع توصيل إلى جميع محافظات العراق.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Link
                href="/products"
                className="inline-flex h-14 items-center gap-2 rounded-full bg-primary px-8 text-lg font-extrabold text-white transition-transform hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-primary-dark"
              >
                تسوّق الآن
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <a
                href="#categories"
                className="inline-flex h-14 items-center rounded-full border-2 border-primary/30 bg-white/70 px-8 text-lg font-extrabold text-primary transition-colors hover:border-primary hover:bg-white"
              >
                تصفّح الأقسام
              </a>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-[2rem] bg-white p-4 shadow-xl shadow-primary/10 ring-1 ring-primary-light">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero-cat.png"
                alt="قطة بجانب وعاء طعام"
                className="aspect-[4/5] w-full rounded-[1.5rem] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mt-16 scroll-mt-28" aria-labelledby="categories-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="categories-heading" className="text-3xl font-black text-ink lg:text-4xl">
            تسوّق حسب القسم
          </h2>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id] ?? Package;
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="group flex flex-col gap-4 rounded-3xl border border-line bg-white p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary transition-transform group-hover:scale-110">
                  <Icon className="h-7 w-7" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xl font-extrabold text-ink group-hover:text-primary">
                    {cat.name}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-primary">
                    تصفّح المنتجات
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Best sellers */}
      <section className="mt-16" aria-labelledby="best-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="best-heading" className="text-3xl font-black text-ink lg:text-4xl">
            الأكثر طلباً
          </h2>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:text-primary-dark"
          >
            عرض الكل
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {featured.length === 0 && (
          <p className="mt-6 rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">
            سنضيف منتجات جديدة قريباً.
          </p>
        )}
      </section>

      {/* Why Pawsify */}
      <section className="mt-16 rounded-[2.5rem] border border-line bg-white px-6 py-12 lg:px-14" aria-labelledby="why-heading">
        <h2 id="why-heading" className="text-center text-3xl font-black text-ink lg:text-4xl">
          لماذا Pawsify؟
        </h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: "جودة موثوقة",
              desc: "نختار منتجاتنا بعناية لتناسب احتياجات قطتك.",
            },
            {
              icon: Truck,
              title: "توصيل لباب البيت",
              desc: "نوصّل إلى جميع محافظات العراق، وتُحدَّد التكلفة والمدة حسب المحافظة.",
            },
            {
              icon: HeartHandshake,
              title: "دعم ومساعدة",
              desc: "تواصل معنا بالاتصال أو عبر إنستغرام أو البريد الإلكتروني.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="rounded-3xl border border-line bg-bg p-6 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
                <Icon className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="mt-16 rounded-[2.5rem] bg-primary px-6 py-12 text-white" aria-labelledby="newsletter-heading">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="newsletter-heading" className="text-3xl font-black">
            وصّلنا رقمك ويوصلك كل عرض جديد
          </h2>
          <p className="mt-2 text-white/85">اكتب رقم الواتساب وتصلك عروضنا وإضافاتنا الجديدة مباشرة.</p>
          <div className="mt-6">
            <WhatsAppForm />
          </div>
          <div className="mt-8 border-t border-white/20 pt-6">
            <p className="mb-3 text-sm font-bold text-white/85">أو اشترك عبر البريد الإلكتروني</p>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
