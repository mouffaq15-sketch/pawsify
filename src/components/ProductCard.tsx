import Link from "next/link";
import type { Product } from "@/db/schema";
import { categoryName } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import { hasVaryingPrices } from "@/lib/sizes";
import { Paw } from "./Paw";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col rounded-3xl border border-line bg-white p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-primary-light">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Paw className="h-16 w-16 text-primary/40" />
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-primary-dark shadow-sm">
          {categoryName(product.category)}
        </span>
        {!product.available && (
          <span className="absolute left-3 top-3 rounded-full bg-red-600 px-3 py-1 text-[11px] font-extrabold text-white shadow-sm">
            نفذ المخزون
          </span>
        )}
      </div>
      <h3 className="mt-3 line-clamp-2 text-base font-bold text-ink group-hover:text-primary">
        {product.name}
      </h3>
      {!product.available && <p className="mt-1 text-xs font-extrabold text-red-600">المنتج غير متوفر حالياً</p>}
      <p className="mt-auto pt-2 text-sm font-extrabold text-primary">
       {hasVaryingPrices(product.sizes, product.price) && product.price !== null && (
          <span className="ml-1 text-xs font-bold text-muted">ابتداءً من</span>
        )}
        {formatPrice(product.price)}
      </p>
    </Link>
  );
}
