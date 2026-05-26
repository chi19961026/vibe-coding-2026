"use client";

import {
  type Conversion,
  type Direction,
  convert,
  formatAmount,
  getReference,
  inputUnitOf,
  outputUnitOf,
} from "@/lib/conversions";

/** Step 3 (result) — input echo, converted value, formula and friendly note. */
export function ConversionResult({
  conversion,
  direction,
  inputValue,
}: {
  conversion: Conversion;
  direction: Direction;
  inputValue: number;
}) {
  const outputValue = convert(conversion, inputValue, direction);
  const inputUnit = inputUnitOf(conversion, direction);
  const outputUnit = outputUnitOf(conversion, direction);
  const reference = getReference(conversion, direction);

  // The note always wants both sides regardless of direction.
  const usValue = direction === "us-to-tw" ? inputValue : outputValue;
  const twValue = direction === "us-to-tw" ? outputValue : inputValue;
  const note = conversion.note(usValue, twValue);

  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {/* Input → result */}
      <div className="p-5">
        <p className="text-xs font-semibold text-stone-400">你輸入</p>
        <p className="mt-0.5 text-xl font-semibold tabular-nums text-stone-600">
          {formatAmount(inputUnit, inputValue)}{" "}
          <span className="text-base font-medium text-stone-400">
            {inputUnit.symbol}
          </span>
        </p>

        <div className="my-3 flex items-center gap-2">
          <span className="h-px flex-1 bg-stone-200" />
          <span className="text-stone-300">↓</span>
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <p className="text-xs font-semibold text-clay">換算結果</p>
        <p className="mt-0.5 tabular-nums">
          <span className="text-4xl font-bold tracking-tight text-clay">
            {formatAmount(outputUnit, outputValue)}
          </span>{" "}
          <span className="text-lg font-semibold text-clay-light">
            {outputUnit.symbol}
          </span>
        </p>
        <p className="mt-0.5 text-sm text-stone-400">{outputUnit.label}</p>
      </div>

      {/* Reference value / formula */}
      <div className="border-t border-stone-100 bg-stone-50 px-5 py-3">
        <p className="text-xs font-semibold text-stone-400">換算基準・公式</p>
        <p className="mt-1 font-mono text-sm font-semibold text-stone-700">
          {reference}
        </p>
      </div>

      {/* Taiwanese-friendly note */}
      <div className="border-t border-stone-100 bg-stone-50 px-5 py-3">
        <p className="text-[13px] leading-relaxed text-stone-600">
          <span className="mr-1">💡</span>
          {note}
        </p>
      </div>
    </div>
  );
}
