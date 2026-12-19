import { Check } from 'lucide-react';

export default function Stepper({ steps = [], currentStep = 0, onStepClick }) {
  return (
    <nav aria-label="Progress steps" className="w-full overflow-x-auto pb-2">
      <ol className="flex items-center gap-2 sm:gap-3 min-w-max">
        {steps.map((step, idx) => {
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;
          const label = typeof step === 'string' ? step : step.label;
          return (
            <li key={idx} className="flex items-center gap-2">
              <button
                type="button"
                disabled={!onStepClick || idx > currentStep}
                onClick={() => onStepClick?.(idx)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                  isCurrent
                    ? 'bg-primary border-primary text-white shadow-[0_6px_14px_-4px_rgba(15,118,110,0.28)]'
                    : isDone
                    ? 'bg-accent/15 border-accent/30 text-accent'
                    : 'bg-white border-ink/12 text-ink/55'
                } ${onStepClick && idx <= currentStep ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-white text-primary'
                      : isDone
                      ? 'bg-accent text-white'
                      : 'bg-muted text-ink/70'
                  }`}
                >
                  {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span>{label}</span>
              </button>
              {idx < steps.length - 1 && (
                <span className="h-[2px] w-4 sm:w-6 bg-ink/15" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
