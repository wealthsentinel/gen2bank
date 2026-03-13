import { useState } from "react";
import { FormSection, FormField, FormSelect, FormTextarea } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const TIME_HORIZONS = [
  { value: "UNDER_3_YEARS", label: "Under 3 years" },
  { value: "3_TO_5_YEARS", label: "3 to 5 years" },
  { value: "5_TO_10_YEARS", label: "5 to 10 years" },
  { value: "OVER_10_YEARS", label: "Over 10 years" },
];

const PRIMARY_GOALS = [
  { value: "Wealth preservation", label: "Wealth preservation — protecting existing capital" },
  { value: "Capital growth", label: "Capital growth — growing wealth over time" },
  { value: "Income generation", label: "Income generation — generating regular income" },
  { value: "Retirement planning", label: "Retirement planning — building retirement savings" },
  { value: "Estate planning", label: "Estate planning — managing wealth across generations" },
  { value: "Other", label: "Other" },
];

export function StepObjectives({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    timeHorizon: data?.investmentObjectives?.timeHorizon ?? "",
    primaryGoal: data?.investmentObjectives?.primaryGoal ?? "",
    purposeOfInvesting: data?.investmentObjectives?.purposeOfInvesting ?? "",
    riskToleranceSelfAssessment: data?.investmentObjectives?.riskToleranceSelfAssessment ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.timeHorizon) e.timeHorizon = "Please select an investment time horizon.";
    if (!form.primaryGoal) e.primaryGoal = "Please select your primary investment goal.";
    if (!form.purposeOfInvesting.trim())
      e.purposeOfInvesting = "Please describe your purpose for investing.";
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("objectives", {
      timeHorizon: form.timeHorizon,
      primaryGoal: form.primaryGoal,
      purposeOfInvesting: form.purposeOfInvesting,
      riskToleranceSelfAssessment: form.riskToleranceSelfAssessment || undefined,
    });
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 5 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Investment objectives</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Understanding your investment goals and time horizon allows us to assess whether the
          platform and its products are suitable for your objectives.
        </p>
      </div>

      <FormSection title="Time horizon">
        <FormField
          label="How long do you intend to invest for?"
          required
          error={errors.timeHorizon}
          hint="This is the minimum period you would expect to keep your money invested."
        >
          <FormSelect
            value={form.timeHorizon}
            onChange={(e) => set("timeHorizon", e.target.value)}
            error={!!errors.timeHorizon}
          >
            <option value="">Select time horizon</option>
            {TIME_HORIZONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <FormSection title="Investment goal">
        <FormField label="Primary investment goal" required error={errors.primaryGoal}>
          <FormSelect
            value={form.primaryGoal}
            onChange={(e) => set("primaryGoal", e.target.value)}
            error={!!errors.primaryGoal}
          >
            <option value="">Select primary goal</option>
            {PRIMARY_GOALS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Purpose of investing"
          required
          error={errors.purposeOfInvesting}
          hint="Please describe in your own words why you are seeking to invest at this time."
        >
          <FormTextarea
            value={form.purposeOfInvesting}
            onChange={(e) => set("purposeOfInvesting", e.target.value)}
            placeholder="e.g. I am looking to build long-term wealth alongside my pension, with a focus on global equity exposure."
            error={!!errors.purposeOfInvesting}
          />
        </FormField>
      </FormSection>

      <FormSection title="Risk awareness (optional)">
        <FormField
          label="How would you describe your attitude to investment risk?"
          hint="This is your personal view, not a formal risk assessment. A full suitability review will follow."
        >
          <FormTextarea
            value={form.riskToleranceSelfAssessment}
            onChange={(e) => set("riskToleranceSelfAssessment", e.target.value)}
            placeholder="e.g. I understand that investments can fall as well as rise and I am comfortable accepting some volatility in pursuit of long-term growth."
          />
        </FormField>
      </FormSection>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
