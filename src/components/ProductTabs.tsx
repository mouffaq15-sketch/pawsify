"use client";

import { useState } from "react";
import type { Product } from "@/db/schema";
import { cx } from "@/lib/utils";

const TABS = [
  { id: "description", label: "وصف المنتج" },
  { id: "ingredients", label: "المكونات" },
  { id: "feeding", label: "دليل التغذية" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ProductTabs({ product }: { product: Product }) {
  const [active, setActive] = useState<TabId>("description");

  const content: Record<TabId, React.ReactNode> = {
    description: product.description || product.shortDescription || "[وصف شامل للمنتج]",
    ingredients: product.ingredients || "[المكونات]",
    feeding: product.feedingGuide || "[دليل التغذية — الجرعة اليومية حسب العمر والمستوى النشاط]",
  };

  return (
    <section aria-label="تفاصيل المنتج" className="mt-12 rounded-[2rem] border border-line bg-white p-6 lg:p-10">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="تبويبات المنتج">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => setActive(tab.id)}
            className={cx(
              "rounded-full px-5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-primary",
              active === tab.id
                ? "bg-primary text-white"
                : "text-muted hover:bg-bg hover:text-primary",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {TABS.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={`panel-${tab.id}`}
          aria-labelledby={`tab-${tab.id}`}
          hidden={active !== tab.id}
          className="mt-6 border-t border-line pt-6"
        >
          <h2 className="text-xl font-black text-ink">
            {tab.id === "description" ? "عن المنتج" : tab.id === "ingredients" ? "المكونات" : "دليل التغذية"}
          </h2>
          <p className="mt-3 text-base leading-8 text-muted">
            {content[tab.id]}
          </p>
        </div>
      ))}
    </section>
  );
}
