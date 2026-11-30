"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { CATEGORIES, GOVERNORATES, ORDER_STATUSES, categoryName, orderStatusLabel } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/utils";
import {


  Package, ShoppingBag, Truck, MessageCircle, Mail, Star, Pencil, Trash2, Plus, LogOut, RefreshCw, KeyRound,
} from "lucide-react";

type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  imageUrl: string | null;
  images: string[] | null;
  sizes: string[] | null;
  featured: boolean;
  available: boolean;
  stock: number;
  description: string | null;
  shortDescription: string | null;
  ingredients: string | null;
  feedingGuide: string | null;
};

type OrderRow = {
  id: number;
  orderNumber: string;
  customerName: string;
  phone: string;
  governorate: string;
  status: string;
  items: Array<{ name: string; qty: number; unitPrice: number | null }>;
  total: number | null;
  createdAt: string | null;
};

type ShippingRow = {
  id: number;
  governorate: string;
  cost: number | null;
  duration: string | null;
};

type DashboardData = {
  subscribers: Array<{ id: number; email: string; createdAt: string | null }>;
  messages: Array<{ id: number; name: string; email: string; message: string; createdAt: string | null }>;
  whatsapp: Array<{ id: number; phone: string; welcomeStatus: string; createdAt: string | null }>;
};

const EMPTY_FORM = {
  id: 0,
  slug: "",
  name: "",
  category: "dry",
  price: "",
  imagesText: "",
  sizes: "",
  description: "",
  shortDescription: "",
  ingredients: "",
  feedingGuide: "",
  featured: false,
  available: true,
  stock: "0",
};

export default function AdminPanel() {
  const [session, setSession] = useState<"loading" | "authed" | "guest">("loading");
  const [tab, setTab] = useState<"products" | "orders" | "whatsapp" | "shipping" | "messages">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [shipping, setShipping] = useState<ShippingRow[]>([]);
  const [messages, setMessages] = useState<DashboardData>({ subscribers: [], messages: [], whatsapp: [] });
  const [loadingData, setLoadingData] = useState(false);

  const [productForm, setProductForm] = useState(EMPTY_FORM);
  const [formMsg, setFormMsg] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [shippingForm, setShippingForm] = useState<Record<string, { cost: string; duration: string }>>({});
  const [shippingMsg, setShippingMsg] = useState("");
  const [rowError, setRowError] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [pRes, oRes, sRes, mRes] = await Promise.all([
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/shipping"),
        fetch("/api/admin/subscribers"),
      ]);
      if (pRes.ok) setProducts(await pRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (sRes.ok) {
        const rows: ShippingRow[] = await sRes.json();
        setShipping(rows);
        setShippingForm(
          Object.fromEntries(
            rows.map((r) => [
              r.governorate,
              { cost: r.cost === null ? "" : String(r.cost), duration: r.duration ?? "" },
            ]),
          ),
        );
      }
      if (mRes.ok) setMessages(await mRes.json());
    } catch {
      // ignore
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/session");
        const data = await res.json();
        setSession(res.ok && data.authenticated ? "authed" : "guest");
      } catch {
        setSession("guest");
      }
    })();
  }, []);

  useEffect(() => {
    if (session !== "authed") return;
    let active = true;
    queueMicrotask(() => {
      if (active) void loadAll();
    });
    return () => { active = false; };
  }, [session, loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: authPassword }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSession("authed");
        setAuthPassword("");
      } else {
        setAuthError(data.error ?? "تعذّر تسجيل الدخول");
      }
    } catch {
      setAuthError("تعذّر الاتصال بالخادم");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setSession("guest");
    setProducts([]); setOrders([]); setShipping([]); setMessages({ subscribers: [], messages: [], whatsapp: [] });
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg("");
    setFormErrors({});
    const isEdit = productForm.id > 0;
    const payload = {
      id: isEdit ? productForm.id : undefined,
      name: productForm.name,
      category: productForm.category,
      price: productForm.price === "" ? null : productForm.price,
      imageUrl: productForm.imagesText.split(/\r?\n/).map((u) => u.trim()).filter(Boolean)[0] ?? "",
      images: productForm.imagesText.split(/\r?\n/).map((u) => u.trim()).filter(Boolean).slice(1),
      sizes: productForm.sizes.split("،").map((s) => s.trim()).filter(Boolean).join(","),
      description: productForm.description,
      shortDescription: productForm.shortDescription,
      ingredients: productForm.ingredients,
      feedingGuide: productForm.feedingGuide,
      featured: productForm.featured,
      available: productForm.available,
      stock: Number(productForm.stock) || 0,
    };
    const url = "/api/admin/products";
    const method = isEdit ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setFormMsg(isEdit ? "تم تحديث المنتج" : "تمت إضافة المنتج");
        setProductForm(EMPTY_FORM);
        await loadAll();
      } else {
        setFormErrors(data.errors ?? {});
        if (data.error) setFormMsg(data.error);
      }
    } catch {
      setFormMsg("تعذّر الاتصال بالخادم");
    }
  };

  const deleteProduct = async (id: number, name: string) => {
    if (!window.confirm(`هل تريد حذف «${name}»؟`)) return;
    try {
      const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts((rows) => rows.filter((p) => p.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const updateAvailability = async (id: number, available: boolean) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    setRowError("");
    setProducts((rows) => rows.map((p) => (p.id === id ? { ...p, available } : p)));
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, available }),
      });
      if (!res.ok) {
        setProducts((rows) => rows.map((p) => (p.id === id ? { ...p, available: !available } : p)));
        setRowError("تعذّر تغيير حالة المنتج");
      }
    } catch {
      setProducts((rows) => rows.map((p) => (p.id === id ? { ...p, available: !available } : p)));
      setRowError("تعذّر الاتصال بالخادم");
    }
  };

  const updateOrderStatus = async (id: number, status: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setOrders((rows) => rows.map((r) => (r.id === id ? { ...r, status } : r)));
      }
    } catch {
      // ignore
    }
  };

  const saveShipping = async () => {
    setShippingMsg("");
    const zones = Object.entries(shippingForm).map(([governorate, v]) => ({
      governorate,
      cost: v.cost === "" ? null : v.cost,
      duration: v.duration.trim() || null,
    }));
    try {
      const res = await fetch("/api/admin/shipping", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zones }),
      });
      const data = await res.json();
      setShippingMsg(res.ok && data.ok ? "تم حفظ جدول التوصيل" : (data.error ?? "تعذّر الحفظ"));
      if (res.ok && data.ok) await loadAll();
    } catch {
      setShippingMsg("تعذّر الاتصال بالخادم");
    }
  };

  if (session === "loading") {
    return <div className="mx-auto max-w-md px-4 py-24 text-center text-muted">جارٍ تحميل...</div>;
  }

  if (session === "guest") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-16">
        <div className="rounded-[2rem] border border-line bg-white p-8 text-center shadow-xl shadow-primary/5">
          <Logo />
          <h1 className="mt-6 text-2xl font-black text-ink">لوحة تحكم المتجر</h1>
          <p className="mt-2 text-sm leading-7 text-muted">أدخل كلمة مرور الإدارة للمتابعة.</p>
          <form onSubmit={handleLogin} noValidate className="mt-6 text-right">
            <label htmlFor="admin-password" className="block text-sm font-bold text-ink">كلمة المرور</label>
            <div className="relative mt-2">
              <KeyRound className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="admin-password"
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                autoComplete="current-password"
                className="h-13 w-full rounded-2xl border border-line bg-bg py-3.5 pr-12 pl-4 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            {authError && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-700">{authError}</p>}
            <button
              type="submit"
              disabled={authLoading || !authPassword}
              className="mt-5 inline-flex h-13 w-full items-center justify-center rounded-2xl bg-primary font-extrabold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {authLoading ? "جارٍ الدخول..." : "دخول"}
            </button>
          </form>
          <p className="mt-4 text-xs text-muted">
            كلمة مرور الإدارة تُضبط عبر متغير البيئة <code dir="ltr" className="rounded bg-bg px-1.5 py-0.5 font-mono text-primary">ADMIN_PASSWORD</code>
          </p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "products" as const, label: "المنتجات", icon: Package, count: products.length },
    { id: "orders" as const, label: "الطلبات", icon: ShoppingBag, count: orders.length },
    { id: "whatsapp" as const, label: "واتساب", icon: MessageCircle, count: messages.whatsapp.length },
    { id: "shipping" as const, label: "التوصيل", icon: Truck, count: shipping.length },
    { id: "messages" as const, label: "الرسائل", icon: Mail, count: messages.messages.length + messages.subscribers.length },
  ];

  const inputClass = "h-12 w-full rounded-2xl border border-line bg-bg px-4 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-ink">لوحة تحكم المتجر</h1>
          <p className="mt-1 text-sm text-muted">أضِف المنتجات وحرّر الأسعار وتابع الطلبات</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            disabled={loadingData}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink hover:border-primary hover:text-primary"
          >
            <RefreshCw className={`h-4 w-4 ${loadingData ? "animate-spin" : ""}`} />
            تحديث
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary-dark px-4 text-sm font-bold text-white hover:bg-primary"
          >
            <LogOut className="h-4 w-4" />
            خروج
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="أقسام اللوحة" className="mt-6 flex gap-2 overflow-x-auto pb-2">
        {tabs.map(({ id, label, icon: Icon, count }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            aria-label={`${label}، ${count} عناصر`}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${
              tab === id ? "bg-primary text-white" : "bg-white text-ink border border-line hover:border-primary"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            <span className={`rounded-full px-2 py-0.5 text-xs ${tab === id ? "bg-white/25" : "bg-primary-light"}`}>{count.toLocaleString("ar-EG")}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "products" && (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Form */}
            <form onSubmit={saveProduct} noValidate className="h-fit rounded-3xl border border-line bg-white p-6 lg:col-span-1">
              <h2 className="flex items-center gap-2 text-lg font-black text-ink">
                <Plus className="h-5 w-5 text-primary" />
                {productForm.id > 0 ? "تعديل المنتج" : "منتج جديد"}
              </h2>
              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor="prod-name" className="block text-xs font-bold text-ink">اسم المنتج</label>
                  <input id="prod-name" required value={productForm.name} onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))} className={`${inputClass} mt-1.5`} placeholder="[اسم المنتج]" />
                  {formErrors.name && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{formErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="prod-category" className="block text-xs font-bold text-ink">القسم</label>
                  <select id="prod-category" value={productForm.category} onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))} className={`${inputClass} mt-1.5`}>
                    {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  {formErrors.category && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{formErrors.category}</p>}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="prod-price" className="block text-xs font-bold text-ink">السعر (د.ع)</label>
                    <input id="prod-price" inputMode="numeric" value={productForm.price} onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))} className={`${inputClass} mt-1.5`} placeholder="[السعر]" />
                    {formErrors.price && <p role="alert" className="mt-1 text-xs font-bold text-red-600">{formErrors.price}</p>}
                  </div>
                  <div>
                    <label htmlFor="prod-stock" className="block text-xs font-bold text-ink">المخزون</label>
                    <input id="prod-stock" inputMode="numeric" value={productForm.stock} onChange={(e) => setProductForm((f) => ({ ...f, stock: e.target.value }))} className={`${inputClass} mt-1.5`} placeholder="0" />
                  </div>
                </div>
                <div>
                  <label htmlFor="prod-size" className="block text-xs font-bold text-ink">الأحجام (مفصولة بفاصلة)</label>
                  <input id="prod-size" dir="rtl" value={productForm.sizes} onChange={(e) => setProductForm((f) => ({ ...f, sizes: e.target.value }))} className={`${inputClass} mt-1.5`} placeholder="الصغير، المتوسط، الكبير" />
                </div>
                <div>
                  <label htmlFor="prod-images" className="block text-xs font-bold text-ink">روابط الصور (رابط في كل سطر، الأول هو الرئيسي، حتى 8 صور)</label>
                  <textarea id="prod-images" dir="ltr" rows={4} value={productForm.imagesText} onChange={(e) => setProductForm((f) => ({ ...f, imagesText: e.target.value }))} className="mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-left text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder={"https://example.com/1.jpg\nhttps://example.com/2.jpg"} />
                  <p className="mt-1 text-xs text-muted">لتقليل الصور احذف سطرها. إذا بقيت صورة واحدة لا تظهر الصور المصغّرة.</p>
                </div>
                <div>
                  <label htmlFor="prod-short" className="block text-xs font-bold text-ink">وصف مختصر (يظهر تحت اسم المنتج)</label>
                  <textarea id="prod-short" rows={2} value={productForm.shortDescription} onChange={(e) => setProductForm((f) => ({ ...f, shortDescription: e.target.value }))} className="mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="لمن يناسب المنتج وأهم ميزة فيه" />
                </div>
                <div>
                  <label htmlFor="prod-description" className="block text-xs font-bold text-ink">الوصف الكامل</label>
                  <textarea id="prod-description" rows={3} value={productForm.description} onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))} className="mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="وصف تفصيلي للمنتج" />
                </div>
                <div>
                  <label htmlFor="prod-ingredients" className="block text-xs font-bold text-ink">المكوّنات</label>
                  <textarea id="prod-ingredients" rows={3} value={productForm.ingredients} onChange={(e) => setProductForm((f) => ({ ...f, ingredients: e.target.value }))} className="mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="مثال: سلمون، أرز، زيت سمك..." />
                </div>
                <div>
                  <label htmlFor="prod-feeding" className="block text-xs font-bold text-ink">دليل التغذية</label>
                  <textarea id="prod-feeding" rows={3} value={productForm.feedingGuide} onChange={(e) => setProductForm((f) => ({ ...f, feedingGuide: e.target.value }))} className="mt-1.5 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" placeholder="الكمية اليومية حسب وزن القطة وعمرها" />
                </div>
                <label className="flex items-center gap-2 text-sm font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="h-5 w-5 rounded border-line text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  />
                  منتج مميز (في الصفحة الرئيسية)
                </label>
                <label className="flex items-center gap-2 text-sm font-bold text-ink">
                  <input
                    type="checkbox"
                    checked={productForm.available}
                    onChange={(e) => setProductForm((f) => ({ ...f, available: e.target.checked }))}
                    className="h-5 w-5 rounded border-line text-primary focus-visible:outline-2 focus-visible:outline-primary"
                  />
                  المنتج متوفر (يعرض في المتجر)
                </label>
              </div>
              {formMsg && <p role="status" className="mt-3 rounded-xl bg-primary-light px-3 py-2 text-sm font-bold text-primary-dark">{formMsg}</p>}
              <div className="mt-4 flex gap-2">
                <button type="submit" className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary font-extrabold text-white hover:bg-primary-dark">
                  <Plus className="h-4 w-4" />
                  {productForm.id > 0 ? "حفظ التعديل" : "إضافة المنتج"}
                </button>
                {productForm.id > 0 && (
                  <button
                    type="button"
                    onClick={() => { setProductForm(EMPTY_FORM); setFormMsg(""); setFormErrors({}); }}
                    className="rounded-2xl border border-line px-4 text-sm font-bold text-muted hover:border-primary hover:text-primary"
                  >
                    إلغاء
                  </button>
                )}
              </div>
            </form>

            {/* Product list */}
            <div className="lg:col-span-2">
              <div className="rounded-3xl border border-line bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-6 py-4">
                  <h2 className="text-base font-black text-ink">قائمة المنتجات ({products.length.toLocaleString("ar-EG")})</h2>
                  {rowError && <p role="alert" className="text-xs font-bold text-red-600">{rowError}</p>}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[46rem] text-right text-sm">
                    <thead>
                      <tr className="bg-bg text-xs font-extrabold uppercase text-muted">
                        <th scope="col" className="px-4 py-3">المنتج</th>
                        <th scope="col" className="px-4 py-3">القسم</th>
                        <th scope="col" className="px-4 py-3">السعر</th>
                        <th scope="col" className="px-4 py-3">مخزون</th>
                        <th scope="col" className="px-4 py-3">التوفر</th>
                        <th scope="col" className="px-4 py-3">مميز</th>
                        <th scope="col" className="px-4 py-3"><span className="sr-only">إجراءات</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-bg/60">
                          <td className="px-4 py-3 font-bold text-ink">{p.name}</td>
                          <td className="px-4 py-3 text-muted">{categoryName(p.category)}</td>
                          <td className="px-4 py-3 font-extrabold text-primary">{formatPrice(p.price)}</td>
                          <td className="px-4 py-3 text-muted">{p.stock.toLocaleString("ar-EG")}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => updateAvailability(p.id, !p.available)}
                              aria-pressed={p.available}
                              aria-label={p.available ? `تحويل ${p.name} إلى نفذ المخزون` : `تفعيل ${p.name}`}
                              title="انقر للتغيير بين متوفر / نفذ المخزون"
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition-colors ${
                                p.available
                                  ? "bg-primary-light text-primary-dark hover:bg-primary hover:text-white"
                                  : "bg-red-50 text-red-700 hover:bg-red-100"
                              }`}
                            >
                              {p.available ? "متوفر" : "نفذ المخزون"}
                            </button>
                          </td>
                          <td className="px-4 py-3">{p.featured ? <Star className="h-4 w-4 fill-primary text-primary" /> : "—"}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-1">
                              <button
                                type="button"
                                aria-label={`تعديل ${p.name}`}
                                onClick={() => setProductForm({
                                  id: p.id,
                                  slug: p.slug,
                                  name: p.name,
                                  category: p.category,
                                  price: p.price === null ? "" : String(p.price),
                                  imagesText: [p.imageUrl, ...(p.images ?? [])].filter(Boolean).join("\n"),
                                  sizes: (p.sizes ?? []).join("، "),
                                  description: p.description ?? "",
                                  shortDescription: p.shortDescription ?? "",
                                  ingredients: p.ingredients ?? "",
                                  feedingGuide: p.feedingGuide ?? "",
                                  featured: p.featured,
                                  available: p.available,
                                  stock: String(p.stock),
                                })}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-primary-light hover:text-primary"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                aria-label={`حذف ${p.name}`}
                                onClick={() => deleteProduct(p.id, p.name)}
                                className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {products.length === 0 && (
                        <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">لا توجد منتجات بعد — أضِف منتجاً من النموذج.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "orders" && (
          <div className="rounded-3xl border border-line bg-white">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-base font-black text-ink">الطلبات ({orders.length.toLocaleString("ar-EG")})</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[42rem] text-right text-sm">
                <thead>
                  <tr className="bg-bg text-xs font-extrabold uppercase text-muted">
                    <th scope="col" className="px-4 py-3">رقم الطلب</th>
                    <th scope="col" className="px-4 py-3">العميل</th>
                    <th scope="col" className="px-4 py-3">المحافظة</th>
                    <th scope="col" className="px-4 py-3">العناصر</th>
                    <th scope="col" className="px-4 py-3">الإجمالي</th>
                    <th scope="col" className="px-4 py-3">الحالة</th>
                    <th scope="col" className="px-4 py-3">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-bg/60 align-top">
                      <td className="px-4 py-3 font-extrabold text-primary" dir="ltr">{o.orderNumber}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-ink">{o.customerName}</p>
                        <p className="text-xs text-muted" dir="ltr">{o.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-muted">{o.governorate}</td>
                      <td className="px-4 py-3 text-muted">{o.items.reduce((s, i) => s + i.qty, 0).toLocaleString("ar-EG")} وحدة</td>
                      <td className="px-4 py-3 font-bold text-ink">{o.total === null ? "[السعر]" : formatPrice(o.total)}</td>
                      <td className="px-4 py-3">
                        <label htmlFor={`status-${o.id}`} className="sr-only">حالة الطلب {o.orderNumber}</label>
                        <select
                          id={`status-${o.id}`}
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                          className="h-10 rounded-xl border border-line bg-bg px-2 text-xs font-bold text-ink outline-none focus:border-primary"
                        >
                          {ORDER_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(o.createdAt)}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">لا توجد طلبات بعد</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "whatsapp" && (
          <div className="rounded-3xl border border-line bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
              <h2 className="text-base font-black text-ink">أرقام واتساب المشتركة ({messages.whatsapp.length.toLocaleString("ar-EG")})</h2>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(messages.whatsapp.map((w) => `+${w.phone}`).join("\n"))}
                className="h-10 rounded-xl border border-line px-4 text-xs font-bold text-ink hover:border-primary hover:text-primary"
              >
                نسخ كل الأرقام
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] text-right text-sm">
                <thead>
                  <tr className="bg-bg text-xs font-extrabold uppercase text-muted">
                    <th scope="col" className="px-4 py-3">الرقم</th>
                    <th scope="col" className="px-4 py-3">الرسالة التلقائية</th>
                    <th scope="col" className="px-4 py-3">التاريخ</th>
                    <th scope="col" className="px-4 py-3">مراسلة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {messages.whatsapp.map((w) => (
                    <tr key={w.id} className="hover:bg-bg/60">
                      <td className="px-4 py-3 font-bold text-ink" dir="ltr">+{w.phone}</td>
                      <td className="px-4 py-3 text-muted">
                        {w.welcomeStatus === "sent" ? "أُرسلت" : w.welcomeStatus === "failed" ? "فشل الإرسال" : "غير مفعّلة"}
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(w.createdAt)}</td>
                      <td className="px-4 py-3">
                        <a
                          href={`https://wa.me/${w.phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-extrabold text-primary underline-offset-4 hover:underline"
                        >
                          فتح واتساب
                        </a>
                      </td>
                    </tr>
                  ))}
                  {messages.whatsapp.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-10 text-center text-muted">لا توجد أرقام بعد</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "shipping" && (
          <div className="rounded-3xl border border-line bg-white p-6">
            <h2 className="text-lg font-black text-ink">جدول تكلفة ومدة التوصيل</h2>
            <p className="mt-1 text-sm text-muted">حدّد التكلفة والمدة لكل محافظة — تُطبّق في صفحة إتمام الشراء.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {shipping.map((row) => (
                <div key={row.governorate} className="rounded-2xl border border-line bg-bg p-4">
                  <p className="text-sm font-extrabold text-ink">{row.governorate}</p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="sr-only">تكلفة التوصيل — {row.governorate}</span>
                      <input
                        inputMode="numeric"
                        value={shippingForm[row.governorate]?.cost ?? ""}
                        onChange={(e) => setShippingForm((f) => ({ ...f, [row.governorate]: { ...(f[row.governorate] ?? { cost: "", duration: "" }), cost: e.target.value } }))}
                        placeholder="السعر (د.ع)"
                        className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
                      />
                    </label>
                    <label className="block">
                      <span className="sr-only">مدة التوصيل — {row.governorate}</span>
                      <input
                        value={shippingForm[row.governorate]?.duration ?? ""}
                        onChange={(e) => setShippingForm((f) => ({ ...f, [row.governorate]: { ...(f[row.governorate] ?? { cost: "", duration: "" }), duration: e.target.value } }))}
                        placeholder="مدة التوصيل"
                        className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
            {shippingMsg && <p role="status" className="mt-4 rounded-xl bg-primary-light px-4 py-3 text-sm font-bold text-primary-dark">{shippingMsg}</p>}
            <button
              type="button"
              onClick={saveShipping}
              className="mt-4 inline-flex h-12 items-center gap-2 rounded-2xl bg-primary px-8 font-extrabold text-white hover:bg-primary-dark"
            >
              <Truck className="h-5 w-5" />
              حفظ جدول التوصيل
            </button>
          </div>
        )}

        {tab === "messages" && (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-3xl border border-line bg-white">
              <div className="border-b border-line px-6 py-4">
                <h2 className="text-base font-black text-ink">رسائل الموقع ({messages.messages.length.toLocaleString("ar-EG")})</h2>
              </div>
              <div className="max-h-96 space-y-3 overflow-y-auto p-4">
                {messages.messages.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-line bg-bg p-4">
                    <p className="text-sm font-extrabold text-ink">{m.name} <span dir="ltr" className="text-xs font-normal text-muted">· {m.email}</span></p>
                    <p className="mt-1 text-sm leading-7 text-muted">{m.message}</p>
                    <p className="mt-1 text-xs text-muted">{formatDate(m.createdAt)}</p>
                  </div>
                ))}
                {messages.messages.length === 0 && <p className="p-6 text-center text-muted">لا توجد رسائل بعد</p>}
              </div>
            </div>
            <div className="rounded-3xl border border-line bg-white">
              <div className="border-b border-line px-6 py-4">
                <h2 className="text-base font-black text-ink">مشتركو النشرة البريدية ({messages.subscribers.length.toLocaleString("ar-EG")})</h2>
              </div>
              <div className="max-h-96 overflow-y-auto p-4">
                <ul className="space-y-2">
                  {messages.subscribers.map((s) => (
                    <li key={s.id} className="flex items-center justify-between rounded-2xl border border-line bg-bg px-4 py-3">
                      <span dir="ltr" className="text-sm font-bold text-ink">{s.email}</span>
                      <span className="text-xs text-muted">{formatDate(s.createdAt)}</span>
                    </li>
                  ))}
                  {messages.subscribers.length === 0 && <p className="p-6 text-center text-muted">لا يوجد مشتركون بعد</p>}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      <p className="mt-8 text-center text-xs text-muted">
        <Link href="/" className="font-bold text-primary underline-offset-4 hover:underline">العودة إلى الموقع</Link>
      </p>
    </div>
  );
}
