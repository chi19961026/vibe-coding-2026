"use client";

import {
  type Category,
  type Conversion,
  type Direction,
  inputUnitOf,
  outputUnitOf,
} from "@/lib/conversions";

/** Allowed while typing: digits with a single optional decimal point. */
const NON_NEGATIVE = /^\d*\.?\d*$/;
/** Same, plus an optional leading minus — only for units that allow it. */
const SIGNED = /^-?\d*\.?\d*$/;

/** Step 3 (input) — pick the exact unit pair and enter a value. */
export function ConversionInput({
  category,
  conversion,
  direction,
  value,
  onValueChange,
  onConversionChange,
  onToggleDirection,
}: {
  category: Category;
  conversion: Conversion;
  direction: Direction;
  value: string;
  onValueChange: (v: string) => void;
  onConversionChange: (id: string) => void;
  onToggleDirection: () => void;
}) {
  const inputUnit = inputUnitOf(conversion, direction);
  const outputUnit = outputUnitOf(conversion, direction);
  const examples =
    direction === "us-to-tw" ? conversion.examples.us : conversion.examples.tw;
  const multi = category.conversions.length > 1;

  const numeric = conversion.allowNegative ? SIGNED : NON_NEGATIVE;

  function handleChange(next: string) {
    if (next === "" || numeric.test(next)) onValueChange(next);
  }

  function toggleSign() {
    onValueChange(
      value.startsWith("-")
        ? value.slice(1)
        : value === ""
          ? "-"
          : "-" + value
    );
  }

  return (
    <div className="space-y-4">
      {/* Unit-pair button group (only when the category has several) */}
      {multi && (
        <div>
          <p className="mb-1.5 text-xs font-semibold text-stone-500">換算項目</p>
          <div
            className={`grid gap-1.5 ${
              category.conversions.length === 2
                ? "grid-cols-2"
                : "grid-cols-3"
            }`}
          >
            {category.conversions.map((c) => {
              const from = inputUnitOf(c, direction);
              const to = outputUnitOf(c, direction);
              const selected = c.id === conversion.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onConversionChange(c.id)}
                  className={`rounded-xl border px-1 py-2 text-[11px] font-semibold leading-tight transition-colors ${
                    selected
                      ? "border-stone-800 bg-stone-800 text-white"
                      : "border-stone-200 bg-white text-stone-600 hover:border-stone-400"
                  }`}
                >
                  {from.label}
                  <span className="mx-0.5 opacity-60">→</span>
                  {to.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Numeric input */}
      <div>
        <p className="mb-1.5 text-xs font-semibold text-stone-500">
          輸入 {inputUnit.label}（{inputUnit.symbol}）
        </p>
        <div className="flex items-center gap-2 rounded-xl border border-stone-300 bg-white pr-3 transition-colors focus-within:border-stone-500">
          {inputUnit.prefix && (
            <span className="select-none pl-4 text-2xl font-bold text-stone-400">
              {inputUnit.prefix}
            </span>
          )}
          <input
            type="text"
            inputMode="decimal"
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder="輸入數字"
            autoFocus
            aria-label={`輸入${inputUnit.label}數值`}
            className={`min-w-0 flex-1 bg-transparent py-3.5 text-3xl font-bold tabular-nums text-stone-800 outline-none placeholder:text-xl placeholder:font-normal placeholder:text-stone-300 ${
              inputUnit.prefix ? "pl-1" : "pl-4"
            }`}
          />
          <span className="shrink-0 text-base font-semibold text-stone-400">
            {inputUnit.symbol}
          </span>
          {value !== "" && (
            <button
              type="button"
              onClick={() => onValueChange("")}
              aria-label="清除"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-200 text-xs text-stone-500 transition-colors hover:bg-stone-300 active:scale-95"
            >
              ✕
            </button>
          )}
        </div>

        {/* Tap-to-fill examples + sign toggle */}
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-stone-400">試試</span>
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => onValueChange(String(ex))}
              className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-800 active:scale-95"
            >
              {ex}
            </button>
          ))}
          {conversion.allowNegative && (
            <button
              type="button"
              onClick={toggleSign}
              className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-200 hover:text-stone-800 active:scale-95"
            >
              ± 正負
            </button>
          )}
        </div>
      </div>

      {/* Swap direction in place */}
      <button
        type="button"
        onClick={onToggleDirection}
        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-stone-300 py-2.5 text-xs font-semibold text-stone-500 transition-colors hover:border-stone-500 hover:text-stone-700"
      >
        <span className="text-sm">⇅</span>
        改成「{outputUnit.label} → {inputUnit.label}」
      </button>
    </div>
  );
}
