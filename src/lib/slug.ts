// أدوات الـ slug: الروابط العربية تصل إلى Next.js مُرمَّزة (%D8%AF...)،
// لذلك يجب فك الترميز وتوحيد الشكل قبل البحث في قاعدة البيانات.

export function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value; // رمز % غير صالح: نُبقي النص كما هو
  }
}

/** كل الصيغ المحتملة للـ slug القادم من الرابط. */
export function slugCandidates(raw: string): string[] {
  const decoded = safeDecode(raw);
  return [...new Set([decoded, decoded.normalize("NFC"), raw, raw.normalize("NFC")])];
}
