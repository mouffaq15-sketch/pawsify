import Link from "next/link";
import { MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { GOVERNORATES } from "@/lib/constants";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link href="/" aria-label="Pawsify — الرئيسية" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
              [جملة تعريفية عن الشركة وموقعها في سوق طعام القطط]
            </p>
            <div className="mt-4 space-y-1 text-sm font-bold text-ink">
              <p>[رقم الهاتف]</p>
              <p>[البريد الإلكتروني]</p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-ink">روابط سريعة</h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li><Link href="/" className="text-muted hover:text-primary">الرئيسية</Link></li>
              <li><Link href="/products" className="text-muted hover:text-primary">متجر طعام القطط</Link></li>
              <li><Link href="/wholesale" className="text-muted hover:text-primary">برنامج الجملة</Link></li>
              <li><Link href="/about" className="text-muted hover:text-primary">من نحن وتواصل</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-ink">
              <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
              نوصّل إلى جميع المحافظات
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted">
              {GOVERNORATES.map((g) => (
                <li key={g} className="truncate">{g}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row">
          <p>© {year} Pawsify — جميع الحقوق محفوظة</p>
          <p>{`${GOVERNORATES.length} محافظة داخل العراق`}</p>
        </div>
      </div>
    </footer>
  );
}
