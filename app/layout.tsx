import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Tajawal } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const tajawal = Tajawal({
  subsets: ["arabic"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
  variable: "--font-tajawal",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pawsify — طعام القطط بالمفرد والجملة",
    template: "%s | Pawsify",
  },
  description:
    "متجر Pawsify لبيع طعام القطط بالمفرد وبواسطتنا بالجملة، مع توصيل إلى جميع محافظات العراق.",
  keywords: ["طعام القطط", "مستلزمات القطط", "الجملة", "Iraq", "Pawsify"],
  openGraph: {
    title: "Pawsify — طعام القطط بالمفرد والجملة",
    description: "متجر لبيع طعام القطط بالمفرد والجملة مع توصيل إلى جميع محافظات العراق.",
    locale: "ar_IQ",
    type: "website",
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={tajawal.variable}>
      <body className="flex min-h-screen flex-col">
        <CartProvider>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
