import { useState } from "react";
import { FormSection, FormField, FormInput, FormSelect, DeclarationCheckbox } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const COUNTRIES = [
  "United Kingdom",
  "United States",
  "Australia",
  "Canada",
  "France",
  "Germany",
  "Ireland",
  "Netherlands",
  "Singapore",
  "Switzerland",
  "United Arab Emirates",
  "Other",
];

export function StepTax({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    taxResidencyCountry: data?.taxResidencyCountry ?? "",
    taxIdentificationNumber: data?.taxIdentificationNumber ?? "",
    isUsPerson: data?.isUsPerson ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: unknown) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.taxResidencyCountry) e.taxResidencyCountry = "Tax residency country is required.";
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("tax", {
      taxResidencyCountry: form.taxResidencyCountry,
      taxIdentificationNumber: form.taxIdentificationNumber || undefined,
      isUsPerson: form.isUsPerson,
    });
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 3 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Residency & tax status</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          We are required to collect tax residency information in accordance with international
          reporting standards, including the Common Reporting Standard (CRS).
        </p>
      </div>

      <FormSection
        title="Tax residency"
        description="Your tax residency is typically the country where you are required to file a tax return."
      >
        <FormField label="Country of tax residency" required error={errors.taxResidencyCountry}>
          <FormSelect
            value={form.taxResidencyCountry}
            onChange={(e) => set("taxResidencyCountry", e.target.value)}
            error={!!errors.taxResidencyCountry}
          >
            <option value="">Select country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField
          label="Tax identification number (TIN)"
          hint="Optional. Your National Insurance number (UK), Social Security number (US), or equivalent. You may leave this blank if you do not have one."
        >
          <FormInput
            value={form.taxIdentificationNumber}
            onChange={(e) => set("taxIdentificationNumber", e.target.value)}
            placeholder="e.g. QQ 12 34 56 A"
          />
        </FormField>
      </FormSection>

      <FormSection
        title="US person status"
        description="US persons are subject to additional reporting obligations under FATCA."
      >
        <DeclarationCheckbox
          label="I am a US person (US citizen, US resident, or US tax resident)"
          description="Check this box if you hold US citizenship, a US green card, or are otherwise considered a US person for tax purposes."
          checked={form.isUsPerson}
          onChange={(v) => set("isUsPerson", v)}
        />
      </FormSection>

      <div className="rounded-lg border border-border/30 bg-secondary/10 px-4 py-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          If you are tax resident in more than one country, please indicate your primary tax
          residency above. You may be asked to provide additional documentation at a later stage.
        </p>
      </div>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
