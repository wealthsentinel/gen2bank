import { useState } from "react";
import { FormSection, FormField, FormInput, FormSelect } from "./FormSection";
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

const NATIONALITIES = [
  "British",
  "American",
  "Australian",
  "Canadian",
  "French",
  "German",
  "Irish",
  "Dutch",
  "Singaporean",
  "Swiss",
  "Emirati",
  "Other",
];

export function StepPersonal({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    legalFirstName: data?.legalFirstName ?? "",
    legalLastName: data?.legalLastName ?? "",
    dateOfBirth: data?.dateOfBirth ?? "",
    nationality: data?.nationality ?? "",
    residenceCountry: data?.residenceCountry ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!form.legalFirstName.trim()) e.legalFirstName = "First name is required.";
    if (!form.legalLastName.trim()) e.legalLastName = "Last name is required.";
    if (!form.dateOfBirth) {
      e.dateOfBirth = "Date of birth is required.";
    } else {
      const dob = new Date(form.dateOfBirth);
      const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
      if (age < 18) e.dateOfBirth = "You must be at least 18 years of age.";
      if (age > 120) e.dateOfBirth = "Please enter a valid date of birth.";
    }
    if (!form.nationality) e.nationality = "Nationality is required.";
    if (!form.residenceCountry) e.residenceCountry = "Country of residence is required.";
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("personal", form);
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 2 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Personal information</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Please provide your legal name and personal details exactly as they appear on your
          official identification documents.
        </p>
      </div>

      <FormSection title="Legal name">
        <div className="grid grid-cols-2 gap-4">
          <FormField label="First name" required error={errors.legalFirstName}>
            <FormInput
              value={form.legalFirstName}
              onChange={(e) => set("legalFirstName", e.target.value)}
              placeholder="e.g. James"
              error={!!errors.legalFirstName}
            />
          </FormField>
          <FormField label="Last name" required error={errors.legalLastName}>
            <FormInput
              value={form.legalLastName}
              onChange={(e) => set("legalLastName", e.target.value)}
              placeholder="e.g. Anderson"
              error={!!errors.legalLastName}
            />
          </FormField>
        </div>
      </FormSection>

      <FormSection title="Date of birth" description="You must be 18 or over to open an account.">
        <FormField label="Date of birth" required error={errors.dateOfBirth}>
          <FormInput
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => set("dateOfBirth", e.target.value)}
            error={!!errors.dateOfBirth}
          />
        </FormField>
      </FormSection>

      <FormSection title="Nationality and residence">
        <FormField label="Nationality" required error={errors.nationality}>
          <FormSelect
            value={form.nationality}
            onChange={(e) => set("nationality", e.target.value)}
            error={!!errors.nationality}
          >
            <option value="">Select nationality</option>
            {NATIONALITIES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </FormSelect>
        </FormField>
        <FormField
          label="Country of residence"
          required
          hint="The country where you currently live."
          error={errors.residenceCountry}
        >
          <FormSelect
            value={form.residenceCountry}
            onChange={(e) => set("residenceCountry", e.target.value)}
            error={!!errors.residenceCountry}
          >
            <option value="">Select country</option>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </FormSection>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
