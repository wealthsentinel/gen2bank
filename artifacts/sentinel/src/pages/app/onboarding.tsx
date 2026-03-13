import { useEffect } from "react";
import { useLocation } from "wouter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { OnboardingProvider, useOnboarding } from "@/contexts/OnboardingContext";
import { OnboardingLayout } from "@/components/onboarding/OnboardingLayout";
import { StepWelcome } from "@/components/onboarding/StepWelcome";
import { StepPersonal } from "@/components/onboarding/StepPersonal";
import { StepTax } from "@/components/onboarding/StepTax";
import { StepFinancial } from "@/components/onboarding/StepFinancial";
import { StepObjectives } from "@/components/onboarding/StepObjectives";
import { StepExperience } from "@/components/onboarding/StepExperience";
import { StepSourceOfWealth } from "@/components/onboarding/StepSourceOfWealth";
import { StepDeclarations } from "@/components/onboarding/StepDeclarations";
import { StepReview } from "@/components/onboarding/StepReview";
import { Loader2 } from "lucide-react";

function OnboardingFlow() {
  const { data, isLoading, activeStep, setActiveStep } = useOnboarding();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (data?.status === "SUBMITTED") {
      setActiveStep(9);
    }
  }, [data?.status, setActiveStep]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const completedStep = data?.currentStep ?? 1;

  function goTo(step: number) {
    if (step <= completedStep + 1) {
      setActiveStep(step);
    }
  }

  function next() {
    setActiveStep(Math.min(activeStep + 1, 9));
  }

  function back() {
    setActiveStep(Math.max(activeStep - 1, 1));
  }

  return (
    <OnboardingLayout
      currentStep={activeStep}
      completedStep={completedStep}
      onGoTo={goTo}
    >
      {activeStep === 1 && <StepWelcome onNext={next} />}
      {activeStep === 2 && <StepPersonal onBack={back} onNext={next} />}
      {activeStep === 3 && <StepTax onBack={back} onNext={next} />}
      {activeStep === 4 && <StepFinancial onBack={back} onNext={next} />}
      {activeStep === 5 && <StepObjectives onBack={back} onNext={next} />}
      {activeStep === 6 && <StepExperience onBack={back} onNext={next} />}
      {activeStep === 7 && <StepSourceOfWealth onBack={back} onNext={next} />}
      {activeStep === 8 && <StepDeclarations onBack={back} onNext={next} />}
      {activeStep === 9 && <StepReview onBack={back} onGoTo={goTo} />}
    </OnboardingLayout>
  );
}

export default function OnboardingPage() {
  return (
    <ProtectedRoute>
      <OnboardingProvider>
        <OnboardingFlow />
      </OnboardingProvider>
    </ProtectedRoute>
  );
}
