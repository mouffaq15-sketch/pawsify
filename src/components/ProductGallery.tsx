"use client";

import { useState } from "react";
import { Paw } from "./Paw";

export function ProductGallery({
  imageUrl,
  images,
  name,
}: {
  imageUrl: string | null;
  images?: string[] | null;
  name: string;
}) {
  // الصورة الرئيسية ثم الإضافية، بدون تكرار أو روابط فارغة
  const all = [...new Set([imageUrl, ...(images ?? [])].filter((u): u is string => !!u && !!u.trim()))];
  const [broken, setBroken] = useState<string[]>([]);
  const [active, setActive] = useState(0);

  // الصور التي فشل تحميلها تُحذف تلقائياً حتى لا تظهر خانات فارغة
  const list = all.filter((u) => !broken.includes(u));
  const current = list[Math.min(active, Math.max(list.length - 1, 0))];
  const markBroken = (u: string) => setBroken((b) => (b.includes(u) ? b : [...b, u]));

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-primary-light p-2 ring-1 ring-primary-light">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={current}
            src={current}
            alt={name}
            onError={() => markBroken(current)}
            className="h-full w-full rounded-[1.75rem] object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-[1.75rem] bg-primary-light text-primary">
            <Paw className="h-28 w-28 text-primary/50" />
            <p className="text-sm font-bold text-primary/70">لا توجد صورة</p>
          </div>
        )}
      </div>

      {/* الصور المصغّرة تظهر فقط عند وجود أكثر من صورة */}
      {list.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3">
          {list.map((u, i) => {
            const isActive = u === current;
            return (
              <button
                key={u}
                type="button"
                aria-label={`صورة ${i + 1}`}
                aria-pressed={isActive}
                onClick={() => setActive(i)}
                className={`aspect-square overflow-hidden rounded-2xl ring-2 transition-all ${
                  isActive ? "ring-primary" : "ring-transparent hover:ring-primary/40"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={u}
                  alt=""
                  onError={() => markBroken(u)}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
