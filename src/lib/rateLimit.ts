const buckets = new Map<string, { count: number; reset: number }>();

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** يعيد true إذا تجاوز المفتاح الحد المسموح خلال النافذة الزمنية. */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  }
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

export const TOO_MANY = { ok: false, error: "محاولات كثيرة، يرجى الانتظار قليلاً ثم المحاولة مجدداً" };
