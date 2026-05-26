"use client";

import { useState } from "react";
import {
  type Direction,
  categories,
  convert,
  toInputString,
} from "@/lib/conversions";
import { StepIndicator } from "@/components/StepIndicator";
import { ConversionDirectionSelector } from "@/components/ConversionDirectionSelector";
import { UnitTypeSelector } from "@/components/UnitTypeSelector";
import { ConversionInput } from "@/components/ConversionInput";
import { ConversionResult } from "@/components/ConversionResult";

export default function Home() {
  const [direction, setDirection] = useState<Direction | null>(null);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [conversionId, setConversionId] = useState<string | null>(null);
  const [rawValue, setRawValue] = useState("");

  const category = categoryId
    ? (categories.find((c) => c.id === categoryId) ?? null)
    : null;
  const conversion = category
    ? (category.conversions.find((c) => c.id === conversionId) ??
      category.conversions[0])
    : null;

  // The visible step is derived from how much has been chosen.
  const step = !direction ? 1 : !category ? 2 : 3;

  const parsed = Number(rawValue);
  const hasInput =
    rawValue !== "" &&
    rawValue !== "-" &&
    rawValue !== "." &&
    rawValue !== "-." &&
    Number.isFinite(parsed);

  function selectCategory(id: string) {
    setCategoryId(id);
    const cat = categories.find((c) => c.id === id);
    setConversionId(cat ? cat.conversions[0].id : null);
  }

  function goToStep(n: number) {
    // Jumping back clears every later choice — including the entered value,
    // which would otherwise leak into a different unit (e.g. a negative
    // temperature carried into a length conversion).
    setRawValue("");
    if (n === 1) {
      setDirection(null);
      setCategoryId(null);
      setConversionId(null);
    } else if (n === 2) {
      setCategoryId(null);
      setConversionId(null);
    }
  }

  function toggleDirection() {
    if (!conversion || !direction) return;
    // Keep the displayed pair of numbers consistent: the current result
    // becomes the new input.
    if (hasInput) {
      setRawValue(toInputString(convert(conversion, parsed, direction)));
    }
    setDirection(direction === "us-to-tw" ? "tw-to-us" : "us-to-tw");
  }

  const stepLabels = [
    direction ? (direction === "us-to-tw" ? "美 → 台" : "台 → 美") : "選方向",
    category ? category.name : "選類別",
    "輸入數值",
  ];

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col bg-paper shadow-sm shadow-stone-400/20">
      {/* Header */}
      <header className="border-b border-stone-200/70 px-5 pb-5 pt-9 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-stone-800">
          美制單位換算
        </h1>
        <p className="mt-1 text-xs text-stone-400">
          給在美國生活、旅遊的台灣人 — 三步驟完成換算
        </p>
      </header>

      {/* Step breadcrumb */}
      <StepIndicator
        steps={stepLabels.map((label) => ({ label }))}
        current={step}
        onStepClick={goToStep}
      />

      {/* Step body */}
      <main className="flex-1 px-4 pb-8 pt-2">
        {step === 1 && (
          <ConversionDirectionSelector
            value={direction}
            onSelect={setDirection}
          />
        )}

        {step === 2 && (
          <UnitTypeSelector
            categories={categories}
            value={categoryId}
            onSelect={selectCategory}
          />
        )}

        {step === 3 && direction && category && conversion && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-semibold text-stone-800">
                第三步 · 輸入數值
              </h2>
              <p className="mt-0.5 text-sm text-stone-400">
                輸入後立即顯示換算結果與公式
              </p>
            </div>

            <ConversionInput
              category={category}
              conversion={conversion}
              direction={direction}
              value={rawValue}
              onValueChange={setRawValue}
              onConversionChange={setConversionId}
              onToggleDirection={toggleDirection}
            />

            {hasInput ? (
              <ConversionResult
                conversion={conversion}
                direction={direction}
                inputValue={parsed}
              />
            ) : (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-5 py-8 text-center">
                <p className="text-sm text-stone-400">
                  在上方輸入數值，這裡就會立刻出現換算結果
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200/70 px-5 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-center">
        <p className="text-[11px] leading-relaxed text-stone-400">
          所有換算都在你的裝置上即時完成，不會上傳任何資料。
        </p>
      </footer>
    </div>
  );
}
