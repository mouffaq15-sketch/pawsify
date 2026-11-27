"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Search, ShoppingCart, Menu, X, ArrowLeft } from "lucide-react";
import { Logo } from "./Logo";
import { useCart } from "@/lib/cart";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "طعام القطط" },
  { href: "/products?category=supplies", label: "مستلزمات" },
  { href: "/wholesale", label: "الجملة" },
  { href: "/about", label: "تواصل معنا" },
];

type SearchResult = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  imageUrl: string | null;
  available?: boolean;
};

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    setResults([]);
    setQuery("");
    setSearching(false);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => searchInputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!searchOpen || q.length < 2) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}&limit=6`, { signal: controller.signal });
        if (!res.ok) throw new Error("Search unavailable");
        const data = (await res.json()) as SearchResult[];
        if (!controller.signal.aborted) setResults(Array.isArray(data) ? data : []);
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  const submitSearch = useCallback(() => {
    const q = query.trim();
    closeSearch();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }, [query, router, closeSearch]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:right-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-white"
      >
        تخطَّ إلى المحتوى
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
          <Link href="/" aria-label="الرئيسية" onClick={() => setMenuOpen(false)} className="shrink-0">
            <Logo variant="inline" />
          </Link>

          <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.split("?")[0]);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    active
                      ? "bg-primary-light text-primary-dark"
                      : "text-ink hover:bg-bg hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="بحث"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-primary hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              href="/cart"
              aria-label={`السلة، ${count} منتجات`}
              className="relative flex h-11 items-center gap-2 rounded-full bg-primary px-4 font-bold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-primary-dark"
            >
              <ShoppingCart className="h-5 w-5" />
              <span className="hidden sm:inline">السلة</span>
              <span className="hidden rounded-full bg-white/25 px-2 py-0.5 text-xs font-extrabold sm:inline">
                {count.toLocaleString("ar-EG")}
              </span>
            </Link>
            <button
              type="button"
              aria-label="فتح القائمة"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink lg:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav aria-label="القائمة الجوالة" className="border-t border-line bg-white px-4 py-3 lg:hidden">
            <ul className="flex flex-col gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-4 py-3 text-base font-bold text-ink hover:bg-bg"
                  >
                    {item.label}
                    <ArrowLeft className="h-4 w-4 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="بحث"
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm"
          onClick={closeSearch}
        >
          <div
            className="mx-auto mt-20 w-[min(92vw,44rem)] overflow-hidden rounded-3xl border border-line bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <Search className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setResults([]);
                  setSearching(e.target.value.trim().length >= 2);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitSearch();
                  if (e.key === "Escape") closeSearch();
                }}
                placeholder="ابحث عن طعام القطط، المكافآت، المستلزمات..."
                aria-label="كلمة البحث"
                className="w-full bg-transparent text-lg text-ink outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="إغلاق البحث"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-bg hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {searching && <p className="px-5 py-4 text-sm text-muted">جارٍ البحث...</p>}
              {!searching && query.trim().length >= 2 && results.length === 0 && (
                <p className="px-5 py-6 text-center text-sm text-muted">
                  لا توجد نتائج لـ «{query.trim()}»
                </p>
              )}
              {!searching && results.length > 0 && (
                <ul className="divide-y divide-line">
                  {results.map((r) => (
                    <li key={r.id}>
                      <Link
                        href={`/products/${r.slug}`}
                        onClick={closeSearch}
                        className="flex items-center gap-3 px-5 py-3 hover:bg-bg"
                      >
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-primary-light">
                          {r.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={r.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <Search className="h-5 w-5 text-primary" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-ink">{r.name}</p>
                          <p className="text-xs text-muted">
                            {r.price === null ? "[السعر]" : `${r.price.toLocaleString("ar-EG")} د.ع`}
                            {r.available === false && (
                              <span className="mr-2 font-bold text-red-600">نفذ المخزون</span>
                            )}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {!searching && query.trim().length < 2 && (
                <p className="px-5 py-6 text-center text-sm text-muted">
                  اكتب حرفين على الأقل للبحث في المنتجات
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={submitSearch}
              className="flex h-14 w-full items-center justify-center gap-2 border-t border-line bg-primary-light/60 text-sm font-bold text-primary-dark transition-colors hover:bg-primary-light"
            >
              عرض جميع النتائج
              <ArrowLeft className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
