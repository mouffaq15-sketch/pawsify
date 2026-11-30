// تحويل رقم عراقي بأي صيغة إلى الصيغة الدولية بلا + (مثل 9647711442667).
// يعيد null إذا لم يكن الرقم رقم موبايل عراقي صالحاً.
export function normalizeIraqiMobile(input: string): string | null {
  const ascii = String(input ?? "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
  let digits = ascii.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("964")) digits = digits.slice(3);
  if (digits.startsWith("0")) digits = digits.slice(1);
  return /^7\d{9}$/.test(digits) ? `964${digits}` : null;
}
