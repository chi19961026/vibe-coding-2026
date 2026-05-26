"use client";

import type { Category } from "@/lib/conversions";

/** Step 2 — choose the unit category. */
export function UnitTypeSelector({
  categories,
  value,
  onSelect,
}: {
  categories: Category[];
  value: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="text-base font-semibold text-stone-800">
        第二步 · 選擇單位類別
      </h2>
      <p className="mt-0.5 text-sm text-stone-400">要換算哪一種單位？</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {categories.map((c) => {
          const selected = value === c.id;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelect(c.id)}
              className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-colors ${
                selected
                  ? "border-stone-800 bg-stone-50"
                  : "border-stone-200 bg-white hover:border-stone-400"
              }`}
            >
              <span className="text-3xl">{c.icon}</span>
              <span className="mt-1.5 font-semibold text-stone-800">
                {c.name}
              </span>
              <span className="mt-0.5 text-[11px] leading-tight text-stone-400">
                {c.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
