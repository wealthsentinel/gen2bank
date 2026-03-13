import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

interface Props {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  isLoading?: boolean;
  isLastStep?: boolean;
  disableNext?: boolean;
}

export function StepNav({
  onBack,
  onNext,
  nextLabel,
  isLoading,
  isLastStep,
  disableNext,
}: Props) {
  return (
    <div className="flex items-center justify-between pt-8 mt-8 border-t border-border/30">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      ) : (
        <div />
      )}

      {onNext && (
        <button
          type="button"
          onClick={onNext}
          disabled={isLoading || disableNext}
          className="inline-flex items-center gap-2 rounded-md bg-foreground px-5 py-2 text-sm font-medium text-background hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              {nextLabel ?? (isLastStep ? "Submit application" : "Save and continue")}
              {!isLastStep && <ArrowRight className="h-3.5 w-3.5" />}
            </>
          )}
        </button>
      )}
    </div>
  );
}
