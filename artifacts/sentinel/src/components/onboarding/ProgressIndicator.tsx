import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const ONBOARDING_STEPS = [
  { step: 1, label: "Overview" },
  { step: 2, label: "Personal" },
  { step: 3, label: "Tax & Residency" },
  { step: 4, label: "Financial" },
  { step: 5, label: "Objectives" },
  { step: 6, label: "Experience" },
  { step: 7, label: "Source of Wealth" },
  { step: 8, label: "Declarations" },
  { step: 9, label: "Review" },
];

interface Props {
  currentStep: number;
  completedStep: number;
  onGoTo?: (step: number) => void;
}

export function ProgressIndicator({ currentStep, completedStep, onGoTo }: Props) {
  return (
    <div className="w-full">
      {/* Desktop: horizontal steps */}
      <div className="hidden md:flex items-center justify-between w-full gap-0">
        {ONBOARDING_STEPS.map((s, i) => {
          const isCompleted = completedStep > s.step;
          const isCurrent = currentStep === s.step;
          const isReachable = s.step <= completedStep + 1;
          const isLast = i === ONBOARDING_STEPS.length - 1;

          return (
            <div key={s.step} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <button
                  type="button"
                  disabled={!isReachable || !onGoTo}
                  onClick={() => isReachable && onGoTo?.(s.step)}
                  className={cn(
                    "h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium transition-all border",
                    isCompleted && "bg-foreground text-background border-foreground cursor-pointer",
                    isCurrent &&
                      !isCompleted &&
                      "bg-background text-foreground border-foreground ring-2 ring-foreground/20",
                    !isCurrent && !isCompleted && "bg-background text-muted-foreground border-border",
                    isReachable && onGoTo && !isCurrent && !isCompleted && "hover:border-muted-foreground cursor-pointer"
                  )}
                >
                  {isCompleted ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : s.step}
                </button>
                <span
                  className={cn(
                    "text-[10px] font-medium whitespace-nowrap",
                    isCurrent ? "text-foreground" : "text-muted-foreground/60"
                  )}
                >
                  {s.label}
                </span>
              </div>
              {!isLast && (
                <div
                  className={cn(
                    "flex-1 h-px mx-2 mb-5",
                    isCompleted ? "bg-foreground/30" : "bg-border/50"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Mobile: compact progress bar */}
      <div className="md:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-foreground">
            Step {currentStep} of {ONBOARDING_STEPS.length}
          </span>
          <span className="text-xs text-muted-foreground">
            {ONBOARDING_STEPS.find((s) => s.step === currentStep)?.label}
          </span>
        </div>
        <div className="h-1 w-full bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-foreground rounded-full transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (ONBOARDING_STEPS.length - 1)) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
