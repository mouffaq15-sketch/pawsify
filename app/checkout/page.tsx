import type { Metadata } from "next";
import { db } from "@/db";
import { products, shippingZones } from "@/db/schema";
import { CheckoutForm } from "@/components/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "إتمام الشراء",
  description: "تأكيد الطلب وتحديد طريقة التوصيل والدفع.",
};

export default async function CheckoutPage() {
  const [zones, allProducts] = await Promise.all([
    db.select().from(shippingZones),
    db.select({ slug: products.slug, name: products.name, available: products.available }).from(products),
  ]);
  const productAvailability = Object.fromEntries(
    allProducts.map((p) => [p.slug, { available: p.available, name: p.name }]),
  );
  return <CheckoutForm zones={zones} productAvailability={productAvailability} />;
}
