import { useState } from "react";
import { FormSection, FormField, FormSelect } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const NET_WORTH_BANDS = [
  { value: "UNDER_100K", label: "Under £100,000" },
  { value: "100K_250K", label: "£100,000 – £250,000" },
  { value: "250K_500K", label: "£250,000 – £500,000" },
  { value: "500K_1M", label: "£500,000 – £1,000,000" },
  { value: "1M_2M", label: "£1,000,000 – £2,000,000" },
  { value: "OVER_2M", label: "Over £2,000,000" },
];

const INCOME_BANDS = [
  { value: "UNDER_30K", label: "Under £30,000" },
  { value: "30K_60K", label: "£30,000 – £60,000" },
  { value: "60K_100K", label: "£60,000 – £100,000" },
  { value: "100K_200K", label: "£100,000 – £200,000" },
  { value: "OVER_200K", label: "Over £200,000" },
];

const LIQUID_BANDS = [
  { value: "UNDER_50K", label: "Under £50,000" },
  { value: "50K_100K", label: "£50,000 – £100,000" },
  { value: "100K_250K", label: "£100,000 – £250,000" },
  { value: "250K_500K", label: "£250,000 – £500,000" },
  { value: "OVER_500K", label: "Over £500,000" },
];

export function StepFinancial({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    netWorthBand: data?.financialSituation?.netWorthBand ?? "",
    annualIncomeBand: data?.financialSituation?.annualIncomeBand ?? "",
    liquidAssetsBand: data?.financialSituation?.liquidAssetsBand ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.netWorthBand) e.netWorthBand = "Please select an approximate net worth range.";
    if (!form.annualIncomeBand) e.annualIncomeBand = "Please select an annual income range.";
    if (!form.liquidAssetsBand) e.liquidAssetsBand = "Please select a liquid assets range.";
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("financial", form);
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 4 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Financial situation</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          This information helps us understand whether investment products available on the platform
          are appropriate for your financial circumstances. All ranges are approximate.
        </p>
      </div>

      <div className="rounded-lg border border-border/30 bg-secondary/10 px-4 py-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          These questions do not require precise figures. Please select the range that most closely
          represents your current situation. All information is treated with strict confidentiality.
        </p>
      </div>

      <FormSection title="Net worth">
        <FormField
          label="Approximate net worth (excluding primary residence)"
          required
          error={errors.netWorthBand}
          hint="Include savings, investments, property, and other assets, excluding the home you live in."
        >
          <FormSelect
            value={form.netWorthBand}
            onChange={(e) => set("netWorthBand", e.target.value)}
            error={!!errors.netWorthBand}
          >
            <option value="">Select range</option>
            {NET_WORTH_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <FormSection title="Annual income">
        <FormField
          label="Approximate gross annual income"
          required
          error={errors.annualIncomeBand}
          hint="Include salary, dividends, rental income, and other regular income sources."
        >
          <FormSelect
            value={form.annualIncomeBand}
            onChange={(e) => set("annualIncomeBand", e.target.value)}
            error={!!errors.annualIncomeBand}
          >
            <option value="">Select range</option>
            {INCOME_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <FormSection title="Liquid assets">
        <FormField
          label="Approximate liquid assets available for investment"
          required
          error={errors.liquidAssetsBand}
          hint="Liquid assets are cash and investments that can be readily sold or converted."
        >
          <FormSelect
            value={form.liquidAssetsBand}
            onChange={(e) => set("liquidAssetsBand", e.target.value)}
            error={!!errors.liquidAssetsBand}
          >
            <option value="">Select range</option>
            {LIQUID_BANDS.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
