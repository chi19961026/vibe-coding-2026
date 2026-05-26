"use client";

type Step = { label: string };

/** Compact 3-step breadcrumb. Completed steps are tappable to go back. */
export function StepIndicator({
  steps,
  current,
  onStepClick,
}: {
  steps: Step[];
  current: number;
  onStepClick: (step: number) => void;
}) {
  return (
    <div className="flex items-center justify-center gap-0.5 px-3 py-3">
      {steps.map((s, i) => {
        const n = i + 1;
        const isActive = n === current;
        const isDone = n < current;
        return (
          <div key={n} className="flex items-center">
            <button
              type="button"
              disabled={!isDone}
              onClick={() => onStepClick(n)}
              className={`flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2.5 transition-colors ${
                isActive
                  ? "bg-stone-800 text-white"
                  : isDone
                    ? "bg-stone-200/70 text-stone-600"
                    : "text-stone-300"
              }`}
            >
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                  isActive
                    ? "bg-white/25 text-white"
                    : isDone
                      ? "bg-stone-700 text-white"
                      : "bg-stone-200 text-stone-400"
                }`}
              >
                {isDone ? "✓" : n}
              </span>
              <span className="max-w-[5.5rem] truncate text-xs font-semibold">
                {s.label}
              </span>
            </button>
            {i < steps.length - 1 && (
              <span
                className={`mx-0.5 h-px w-3 ${
                  isDone ? "bg-stone-400" : "bg-stone-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
