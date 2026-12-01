// الأحجام والأسعار: كل حجم يُكتب في لوحة الإدارة بصيغة «الحجم=السعر»
// مثال: 400 غرام=5000، 2 كغم=15000، 10 كغم=60000
// الأحجام بدون سعر تأخذ سعر المنتج الأساسي.

export type SizeOption = { label: string; price: number | null };

const DEFAULT_SIZES = ["الصغير", "المتوسط", "الكبير"];

function toLatinDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
}

/** يفصل «400 غرام=5000» إلى الاسم والسعر. */
export function parseSize(entry: string): SizeOption {
  const i = entry.lastIndexOf("=");
  if (i === -1) return { label: entry.trim(), price: null };
  const label = entry.slice(0, i).trim();
  const digits = toLatinDigits(entry.slice(i + 1)).replace(/\D/g, "");
  return { label: label || entry.trim(), price: digits ? Number(digits) : null };
}

/** قائمة الأحجام جاهزة للعرض، مع سعر كل حجم. */
export function sizeOptions(sizes: string[] | null | undefined, basePrice: number | null): SizeOption[] {
  const list = (sizes ?? []).map(parseSize).filter((s) => s.label);
  if (list.length === 0) return DEFAULT_SIZES.map((label) => ({ label, price: basePrice }));
  return list.map((s) => ({ label: s.label, price: s.price ?? basePrice }));
}

/** سعر الحجم المختار (يُستخدم في السيرفر عند تثبيت الطلب). */
export function priceForSize(
  sizes: string[] | null | undefined,
  basePrice: number | null,
  size: string | null,
): number | null {
  const hit = size ? sizeOptions(sizes, basePrice).find((o) => o.label === size) : undefined;
  return hit ? hit.price : basePrice;
}

/** هل تختلف الأسعار بين الأحجام؟ (لعرض «ابتداءً من») */
export function hasVaryingPrices(sizes: string[] | null | undefined, basePrice: number | null): boolean {
  const prices = new Set(sizeOptions(sizes, basePrice).map((o) => o.price).filter((p) => p !== null));
  return prices.size > 1;
}
