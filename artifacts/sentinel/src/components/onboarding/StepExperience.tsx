import { useState } from "react";
import { FormSection, FormField, FormSelect } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const YEARS = [
  { value: "NONE", label: "No investing experience" },
  { value: "UNDER_2", label: "Under 2 years" },
  { value: "2_TO_5", label: "2 to 5 years" },
  { value: "5_TO_10", label: "5 to 10 years" },
  { value: "OVER_10", label: "Over 10 years" },
];

const LEVELS = [
  { value: "NONE", label: "None — no experience" },
  { value: "LIMITED", label: "Limited — basic awareness only" },
  { value: "MODERATE", label: "Moderate — some transactions made" },
  { value: "SUBSTANTIAL", label: "Substantial — regular transactions" },
  { value: "EXTENSIVE", label: "Extensive — professional or deep experience" },
];

const PORTFOLIO_SIZE = [
  { value: "UNDER_50K", label: "Under £50,000" },
  { value: "50K_250K", label: "£50,000 – £250,000" },
  { value: "250K_500K", label: "£250,000 – £500,000" },
  { value: "500K_1M", label: "£500,000 – £1,000,000" },
  { value: "OVER_1M", label: "Over £1,000,000" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];

const INSTRUMENTS = [
  { key: "experienceEquities", label: "Equities (shares)", hint: "Listed company shares on stock exchanges." },
  { key: "experienceBonds", label: "Bonds (fixed income)", hint: "Government or corporate debt instruments." },
  { key: "experienceFunds", label: "Funds & ETFs", hint: "Mutual funds, unit trusts, index funds, or exchange-traded funds." },
  { key: "experienceDerivatives", label: "Derivatives", hint: "Options, futures, CFDs, or similar instruments." },
];

export function StepExperience({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    yearsInvesting: data?.investmentExperience?.yearsInvesting ?? "",
    experienceEquities: data?.investmentExperience?.experienceEquities ?? "",
    experienceBonds: data?.investmentExperience?.experienceBonds ?? "",
    experienceFunds: data?.investmentExperience?.experienceFunds ?? "",
    experienceDerivatives: data?.investmentExperience?.experienceDerivatives ?? "",
    totalPortfolioSize: data?.investmentExperience?.totalPortfolioSize ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.yearsInvesting) e.yearsInvesting = "Please indicate your years of investing experience.";
    if (!form.experienceEquities) e.experienceEquities = "Required.";
    if (!form.experienceBonds) e.experienceBonds = "Required.";
    if (!form.experienceFunds) e.experienceFunds = "Required.";
    if (!form.experienceDerivatives) e.experienceDerivatives = "Required.";
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("experience", {
      yearsInvesting: form.yearsInvesting,
      experienceEquities: form.experienceEquities,
      experienceBonds: form.experienceBonds,
      experienceFunds: form.experienceFunds,
      experienceDerivatives: form.experienceDerivatives,
      totalPortfolioSize: form.totalPortfolioSize || undefined,
    });
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 6 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Investment experience</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          We are required to understand your level of investment experience. There are no right or
          wrong answers — please answer as accurately as possible.
        </p>
      </div>

      <FormSection title="Overall experience">
        <FormField
          label="How many years have you been investing?"
          required
          error={errors.yearsInvesting}
        >
          <FormSelect
            value={form.yearsInvesting}
            onChange={(e) => set("yearsInvesting", e.target.value)}
            error={!!errors.yearsInvesting}
          >
            <option value="">Select years</option>
            {YEARS.map((y) => (
              <option key={y.value} value={y.value}>
                {y.label}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Current portfolio size (optional)"
          hint="Across all investment accounts. This is not required."
        >
          <FormSelect
            value={form.totalPortfolioSize}
            onChange={(e) => set("totalPortfolioSize", e.target.value)}
          >
            <option value="">Prefer not to say</option>
            {PORTFOLIO_SIZE.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <FormSection
        title="Experience by asset class"
        description="For each asset class, please indicate your level of experience."
      >
        {INSTRUMENTS.map((inst) => (
          <FormField
            key={inst.key}
            label={inst.label}
            hint={inst.hint}
            required
            error={errors[inst.key]}
          >
            <FormSelect
              value={form[inst.key as keyof typeof form]}
              onChange={(e) => set(inst.key, e.target.value)}
              error={!!errors[inst.key]}
            >
              <option value="">Select level</option>
              {LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </FormSelect>
          </FormField>
        ))}
      </FormSection>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
