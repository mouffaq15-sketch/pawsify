import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, ArrowLeft } from "lucide-react";
import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { categoryName } from "@/lib/constants";
import { slugCandidates } from "@/lib/slug";
import { ProductGallery } from "@/components/ProductGallery";
import { PurchasePanel } from "@/components/PurchasePanel";
import { ProductTabs } from "@/components/ProductTabs";
import { ProductCard } from "@/components/ProductCard";

type Params = Promise<{ slug: string }>;

async function getProduct(slug: string) {
  const rows = await db
    .select()
    .from(products)
    .where(inArray(products.slug, slugCandidates(slug)))
    .limit(1);
  return rows[0] ?? null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "المنتج غير موجود" };
  return {
    title: product.name,
    description: product.shortDescription || product.description || "منتج من متجر Pawsify",
    openGraph: { title: product.name, type: "website" },
  };
}

export default async function ProductDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const similarRows = await db
    .select()
    .from(products)
    .where(
      and(
        eq(products.category, product.category),
        ne(products.slug, product.slug),
        eq(products.available, true),
      ),
    )
    .limit(3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="مسار التنقل" className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <Link href="/" className="hover:text-primary">الرئيسية</Link>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <Link href="/products" className="hover:text-primary">طعام القطط</Link>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        <span className="font-bold text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <ProductGallery imageUrl={product.imageUrl} images={product.images} name={product.name} />

        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-light px-4 py-1.5 text-xs font-bold text-primary-dark">
            {categoryName(product.category)}
            {!product.available && (
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                نفذ المخزون
              </span>
            )}
          </span>
          <h1 className="mt-4 text-3xl font-black leading-snug text-ink lg:text-4xl lg:leading-snug">
            {product.name}
          </h1>
          {product.shortDescription && (
            <p className="mt-3 leading-8 text-muted">{product.shortDescription}</p>
          )}

          <PurchasePanel product={product} />
        </div>
      </div>

      <ProductTabs product={product} />

      {/* Similar products */}
      <section className="mt-14" aria-labelledby="similar-heading">
        <div className="flex items-end justify-between gap-4">
          <h2 id="similar-heading" className="text-2xl font-black text-ink lg:text-3xl">
            منتجات مشابهة
          </h2>
          <Link href="/products" className="inline-flex items-center gap-1 text-sm font-extrabold text-primary hover:text-primary-dark">
            عرض الكل
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        {similarRows.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarRows.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-3xl border border-dashed border-line bg-white p-8 text-center text-muted">
            لا توجد منتجات مشابهة متوفرة حالياً.
          </p>
        )}
      </section>
    </div>
  );
}
