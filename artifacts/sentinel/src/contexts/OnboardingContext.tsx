import { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { ReactNode } from "react";

export type OnboardingStatus = "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";

export interface FinancialSituation {
  netWorthBand: string;
  annualIncomeBand: string;
  liquidAssetsBand: string;
}

export interface InvestmentObjectives {
  timeHorizon: string;
  primaryGoal: string;
  purposeOfInvesting: string;
  riskToleranceSelfAssessment?: string;
}

export interface InvestmentExperience {
  yearsInvesting: string;
  experienceEquities: string;
  experienceBonds: string;
  experienceFunds: string;
  experienceDerivatives: string;
  totalPortfolioSize?: string;
}

export interface SourceOfWealth {
  sourceEmployment: boolean;
  sourceBusinessOwnership: boolean;
  sourceInheritance: boolean;
  sourceInvestments: boolean;
  sourceOther: boolean;
  sourceOtherDescription?: string;
  wealthNarrative?: string;
}

export interface DeclarationConsent {
  confirmedAccuracy: boolean;
  acknowledgedRisk: boolean;
  consentedToTerms: boolean;
  consentedToDataProcessing: boolean;
}

export interface OnboardingData {
  id?: string;
  status: OnboardingStatus;
  currentStep: number;
  legalFirstName?: string;
  legalLastName?: string;
  dateOfBirth?: string;
  nationality?: string;
  residenceCountry?: string;
  taxResidencyCountry?: string;
  taxIdentificationNumber?: string;
  isUsPerson?: boolean;
  financialSituation?: FinancialSituation | null;
  investmentObjectives?: InvestmentObjectives | null;
  investmentExperience?: InvestmentExperience | null;
  sourceOfWealth?: SourceOfWealth | null;
  declarationConsent?: DeclarationConsent | null;
  submittedAt?: string | null;
}

interface OnboardingContextValue {
  data: OnboardingData | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  activeStep: number;
  setActiveStep: (step: number) => void;
  refresh: () => Promise<void>;
  saveStep: (endpoint: string, payload: Record<string, unknown>) => Promise<boolean>;
  submit: () => Promise<boolean>;
}

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

async function apiFetch(path: string, options?: RequestInit) {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "An error occurred.");
  return json;
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<OnboardingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(1);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const json = await apiFetch("/onboarding/me");
      setData(json);
      setActiveStep(json.currentStep ?? 1);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveStep = useCallback(
    async (endpoint: string, payload: Record<string, unknown>): Promise<boolean> => {
      setIsSaving(true);
      setError(null);
      try {
        const result = await apiFetch(`/onboarding/${endpoint}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        setActiveStep(result.currentStep);
        await refresh();
        return true;
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "An error occurred.");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [refresh]
  );

  const submit = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    setError(null);
    try {
      await apiFetch("/onboarding/submit", { method: "POST" });
      await refresh();
      return true;
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [refresh]);

  return (
    <OnboardingContext.Provider
      value={{ data, isLoading, isSaving, error, activeStep, setActiveStep, refresh, saveStep, submit }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding(): OnboardingContextValue {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
