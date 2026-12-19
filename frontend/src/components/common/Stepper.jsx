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
                className={`inline-flex items-center gap-2 rounded-md border-[2.5px] border-ink px-3 py-1.5 text-xs sm:text-sm font-bold transition-all ${
                  isCurrent
                    ? 'bg-primary text-ink shadow-[3px_3px_0_0_#000]'
                    : isDone
                    ? 'bg-accent text-ink'
                    : 'bg-white text-ink/60'
                } ${onStepClick && idx <= currentStep ? 'cursor-pointer' : 'cursor-default'}`}
              >
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink bg-white text-[11px] font-extrabold">
                  {isDone ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span>{label}</span>
              </button>
              {idx < steps.length - 1 && (
                <span className="h-[3px] w-4 sm:w-6 bg-ink" aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
