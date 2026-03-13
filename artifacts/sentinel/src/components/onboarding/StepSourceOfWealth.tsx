import { useState } from "react";
import { FormSection, FormField, FormTextarea } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const SOURCES = [
  {
    key: "sourceEmployment",
    label: "Employment income",
    description: "Salary, bonuses, or other employment compensation.",
  },
  {
    key: "sourceBusinessOwnership",
    label: "Business ownership or sale",
    description: "Income or proceeds from owning, operating, or selling a business.",
  },
  {
    key: "sourceInheritance",
    label: "Inheritance or gift",
    description: "Assets received through inheritance or as a gift.",
  },
  {
    key: "sourceInvestments",
    label: "Investment returns",
    description: "Capital gains, dividends, or proceeds from the sale of investments.",
  },
  {
    key: "sourceOther",
    label: "Other source",
    description: "Any other source of wealth not listed above.",
  },
];

export function StepSourceOfWealth({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    sourceEmployment: data?.sourceOfWealth?.sourceEmployment ?? false,
    sourceBusinessOwnership: data?.sourceOfWealth?.sourceBusinessOwnership ?? false,
    sourceInheritance: data?.sourceOfWealth?.sourceInheritance ?? false,
    sourceInvestments: data?.sourceOfWealth?.sourceInvestments ?? false,
    sourceOther: data?.sourceOfWealth?.sourceOther ?? false,
    sourceOtherDescription: data?.sourceOfWealth?.sourceOtherDescription ?? "",
    wealthNarrative: data?.sourceOfWealth?.wealthNarrative ?? "",
  });
  const [selectionError, setSelectionError] = useState("");

  function toggle(key: string) {
    setForm((f) => ({ ...f, [key]: !f[key as keyof typeof f] }));
    setSelectionError("");
  }

  function validate() {
    const anySelected =
      form.sourceEmployment ||
      form.sourceBusinessOwnership ||
      form.sourceInheritance ||
      form.sourceInvestments ||
      form.sourceOther;
    if (!anySelected) {
      setSelectionError("Please select at least one source of wealth.");
      return false;
    }
    return true;
  }

  async function handleNext() {
    if (!validate()) return;
    const ok = await saveStep("source-of-wealth", {
      sourceEmployment: form.sourceEmployment,
      sourceBusinessOwnership: form.sourceBusinessOwnership,
      sourceInheritance: form.sourceInheritance,
      sourceInvestments: form.sourceInvestments,
      sourceOther: form.sourceOther,
      sourceOtherDescription: form.sourceOtherDescription || undefined,
      wealthNarrative: form.wealthNarrative || undefined,
    });
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 7 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Source of wealth</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          We are required to understand the origin of the assets you intend to invest. This
          information is used to meet our anti-money laundering obligations. Please select all that
          apply.
        </p>
      </div>

      <FormSection title="Primary sources of wealth">
        <div className="space-y-3">
          {SOURCES.map((s) => (
            <label
              key={s.key}
              className={`flex items-start gap-3 rounded-lg border p-4 cursor-pointer transition-colors ${
                form[s.key as keyof typeof form]
                  ? "border-foreground/40 bg-secondary/20"
                  : "border-border/40 bg-secondary/5 hover:border-border/60"
              }`}
            >
              <div className="flex-shrink-0 mt-0.5">
                <input
                  type="checkbox"
                  checked={!!form[s.key as keyof typeof form]}
                  onChange={() => toggle(s.key)}
                  className="sr-only"
                />
                <div
                  className={`h-4 w-4 rounded border flex items-center justify-center transition-all ${
                    form[s.key as keyof typeof form]
                      ? "bg-foreground border-foreground"
                      : "border-border/60 bg-secondary/20"
                  }`}
                >
                  {form[s.key as keyof typeof form] && (
                    <svg className="h-2.5 w-2.5 text-background" fill="none" viewBox="0 0 12 12">
                      <path
                        d="M2 6l3 3 5-5"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{s.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{s.description}</p>
              </div>
            </label>
          ))}
        </div>
        {selectionError && (
          <p className="text-[11px] text-red-400 mt-1">{selectionError}</p>
        )}
      </FormSection>

      {form.sourceOther && (
        <FormSection title="Other source details">
          <FormField
            label="Please describe the other source of wealth"
            hint="Provide a brief description of the other source(s) of wealth."
          >
            <FormTextarea
              value={form.sourceOtherDescription}
              onChange={(e) => setForm((f) => ({ ...f, sourceOtherDescription: e.target.value }))}
              placeholder="e.g. Compensation from legal settlement."
            />
          </FormField>
        </FormSection>
      )}

      <FormSection title="Additional context (optional)">
        <FormField
          label="Brief narrative of how your wealth was accumulated"
          hint="Optional. Any additional context that helps describe the origin of your investable assets."
        >
          <FormTextarea
            value={form.wealthNarrative}
            onChange={(e) => setForm((f) => ({ ...f, wealthNarrative: e.target.value }))}
            placeholder="e.g. I have accumulated savings through 20 years of employment in financial services, supplemented by proceeds from the sale of a property in 2019."
          />
        </FormField>
      </FormSection>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
