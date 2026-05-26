"use client";

import type { Direction } from "@/lib/conversions";

const OPTIONS: {
  value: Direction;
  flags: string;
  title: string;
  subtitle: string;
}[] = [
  {
    value: "us-to-tw",
    flags: "🇺🇸 → 🇹🇼",
    title: "美國單位 換成 台灣單位",
    subtitle: "看懂美國的溫度、距離、重量與面積",
  },
  {
    value: "tw-to-us",
    flags: "🇹🇼 → 🇺🇸",
    title: "台灣單位 換成 美國單位",
    subtitle: "把熟悉的台灣單位換成美國說法",
  },
];

/** Step 1 — choose the conversion direction. */
export function ConversionDirectionSelector({
  value,
  onSelect,
}: {
  value: Direction | null;
  onSelect: (d: Direction) => void;
}) {
  return (
    <div>
      <h2 className="text-base font-semibold text-stone-800">
        第一步 · 選擇換算方向
      </h2>
      <p className="mt-0.5 text-sm text-stone-400">你想把哪一種單位換成另一種？</p>

      <div className="mt-4 space-y-3">
        {OPTIONS.map((o) => {
          const selected = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              onClick={() => onSelect(o.value)}
              className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                selected
                  ? "border-stone-800 bg-stone-50"
                  : "border-stone-200 bg-white hover:border-stone-400"
              }`}
            >
              <span className="shrink-0 whitespace-nowrap text-lg">
                {o.flags}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-stone-800">
                  {o.title}
                </span>
                <span className="mt-0.5 block text-xs text-stone-400">
                  {o.subtitle}
                </span>
              </span>
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                  selected
                    ? "border-stone-800 bg-stone-800 text-white"
                    : "border-stone-300 text-transparent"
                }`}
              >
                ✓
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
