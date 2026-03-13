import { useState } from "react";
import { DeclarationCheckbox } from "./FormSection";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";

interface Props {
  onBack: () => void;
  onNext: () => void;
}

const DECLARATIONS = [
  {
    key: "confirmedAccuracy",
    label: "I confirm that all information I have provided is accurate and complete to the best of my knowledge.",
    description:
      "Providing false or misleading information may result in your application being declined or your account being closed.",
  },
  {
    key: "acknowledgedRisk",
    label: "I acknowledge that investments can fall as well as rise and that I may get back less than I invest.",
    description:
      "Past performance is not a reliable indicator of future results. Capital is at risk.",
  },
  {
    key: "consentedToTerms",
    label: "I have read and agree to the Sentinel platform terms and conditions.",
    description:
      "By checking this box you confirm you have reviewed and accept the terms of use for this platform.",
  },
  {
    key: "consentedToDataProcessing",
    label: "I consent to my personal and financial data being processed for account suitability purposes.",
    description:
      "Your data will be processed in accordance with our privacy policy and applicable data protection legislation.",
  },
];

export function StepDeclarations({ onBack, onNext }: Props) {
  const { data, saveStep, isSaving } = useOnboarding();

  const [form, setForm] = useState({
    confirmedAccuracy: data?.declarationConsent?.confirmedAccuracy ?? false,
    acknowledgedRisk: data?.declarationConsent?.acknowledgedRisk ?? false,
    consentedToTerms: data?.declarationConsent?.consentedToTerms ?? false,
    consentedToDataProcessing: data?.declarationConsent?.consentedToDataProcessing ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggle(key: string, value: boolean) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate() {
    const e: Record<string, string> = {};
    DECLARATIONS.forEach((d) => {
      if (!form[d.key as keyof typeof form]) {
        e[d.key] = "This declaration is required to proceed.";
      }
    });
    return e;
  }

  async function handleNext() {
    const e = validate();
    if (Object.keys(e).length > 0) {
      setErrors(e);
      return;
    }
    const ok = await saveStep("declarations", form);
    if (ok) onNext();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 8 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Declarations & consent</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Before proceeding to review your application, please read and confirm each of the
          following declarations. All confirmations are required.
        </p>
      </div>

      <div className="space-y-3">
        {DECLARATIONS.map((d) => (
          <DeclarationCheckbox
            key={d.key}
            label={d.label}
            description={d.description}
            checked={!!form[d.key as keyof typeof form]}
            onChange={(v) => toggle(d.key, v)}
            error={errors[d.key]}
          />
        ))}
      </div>

      <div className="rounded-lg border border-border/30 bg-secondary/10 px-4 py-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          These confirmations are recorded with a timestamp and form part of your application
          record. They may be reviewed by our compliance team as part of the account approval
          process.
        </p>
      </div>

      <StepNav onBack={onBack} onNext={handleNext} isLoading={isSaving} />
    </div>
  );
}
