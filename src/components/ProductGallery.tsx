"use client";

import { useState } from "react";
import { Paw } from "./Paw";
import { ThumbsUp } from "lucide-react";

export function ProductGallery({
  imageUrl,
  name,
}: {
  imageUrl: string | null;
  name: string;
}) {
  const [active, setActive] = useState(0);
  const slots = [0, 1, 2, 3];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-primary-light p-2 ring-1 ring-primary-light">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} className="h-full w-full rounded-[1.75rem] object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-[1.75rem] bg-primary-light text-primary">
            <Paw className="h-28 w-28 text-primary/50" />
            <p className="text-sm font-bold text-primary/70">[صورة المنتج]</p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-3">
        {slots.map((i) => {
          const isActive = active === i;
          return (
            <button
              key={i}
              type="button"
              aria-label={`صورة ${i + 1}`}
              aria-pressed={isActive}
              onClick={() => setActive(i)}
              className={`aspect-square overflow-hidden rounded-2xl ring-2 transition-all ${
                isActive ? "ring-primary" : "ring-transparent hover:ring-primary/40"
              }`}
            >
              <span className="relative flex h-full w-full items-center justify-center bg-primary-light">
                {i === 0 && imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <Paw className="h-8 w-8 text-primary/40" />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {imageUrl && (
        <p className="mt-3 flex items-center justify-center gap-2 text-xs font-bold text-primary-dark">
          <ThumbsUp className="h-4 w-4" />
          صورة المنتج المعروضة
        </p>
      )}
    </div>
  );
}
