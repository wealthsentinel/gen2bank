import { CheckCircle2, Edit2 } from "lucide-react";
import { StepNav } from "./StepNav";
import { useOnboarding } from "@/contexts/OnboardingContext";
import { useState } from "react";

interface Props {
  onBack: () => void;
  onGoTo: (step: number) => void;
}

const BAND_LABELS: Record<string, string> = {
  UNDER_100K: "Under £100,000",
  "100K_250K": "£100,000 – £250,000",
  "250K_500K": "£250,000 – £500,000",
  "500K_1M": "£500,000 – £1,000,000",
  "1M_2M": "£1,000,000 – £2,000,000",
  OVER_2M: "Over £2,000,000",
  UNDER_30K: "Under £30,000",
  "30K_60K": "£30,000 – £60,000",
  "60K_100K": "£60,000 – £100,000",
  "100K_200K": "£100,000 – £200,000",
  OVER_200K: "Over £200,000",
  UNDER_50K: "Under £50,000",
  "50K_100K": "£50,000 – £100,000",
  "100K_250K_L": "£100,000 – £250,000",
  "250K_500K_L": "£250,000 – £500,000",
  OVER_500K: "Over £500,000",
  UNDER_3_YEARS: "Under 3 years",
  "3_TO_5_YEARS": "3 to 5 years",
  "5_TO_10_YEARS": "5 to 10 years",
  OVER_10_YEARS: "Over 10 years",
  NONE: "None",
  UNDER_2: "Under 2 years",
  "2_TO_5": "2 to 5 years",
  "5_TO_10": "5 to 10 years",
  OVER_10: "Over 10 years",
  LIMITED: "Limited",
  MODERATE: "Moderate",
  SUBSTANTIAL: "Substantial",
  EXTENSIVE: "Extensive",
  "50K_250K": "£50,000 – £250,000",
  "500K_1M_P": "£500,000 – £1,000,000",
  OVER_1M: "Over £1,000,000",
  PREFER_NOT_TO_SAY: "Prefer not to say",
};

function label(val: string | undefined | null): string {
  if (!val) return "—";
  return BAND_LABELS[val] ?? val;
}

interface SectionProps {
  title: string;
  step: number;
  onEdit: (step: number) => void;
  rows: Array<{ label: string; value: string | boolean | undefined | null }>;
}

function ReviewSection({ title, step, onEdit, rows }: SectionProps) {
  return (
    <div className="rounded-lg border border-border/40 bg-card overflow-hidden">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/30">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <button
          type="button"
          onClick={() => onEdit(step)}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <Edit2 className="h-3 w-3" />
          Edit
        </button>
      </div>
      <div className="divide-y divide-border/20">
        {rows.map((row) => (
          <div key={row.label} className="flex items-start justify-between px-5 py-3 gap-4">
            <span className="text-xs text-muted-foreground flex-shrink-0 w-40">{row.label}</span>
            <span className="text-xs text-foreground text-right">
              {row.value === true
                ? "Yes"
                : row.value === false
                ? "No"
                : row.value
                ? String(row.value)
                : "—"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StepReview({ onBack, onGoTo }: Props) {
  const { data, submit, isSaving, error } = useOnboarding();
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  async function handleSubmit() {
    setSubmitError("");
    const ok = await submit();
    if (ok) {
      setSubmitted(true);
    } else {
      setSubmitError(error ?? "Submission failed. Please try again.");
    }
  }

  if (submitted || data?.status === "SUBMITTED") {
    return (
      <div className="space-y-8">
        <div className="text-center py-12 space-y-4">
          <div className="flex justify-center">
            <CheckCircle2 className="h-12 w-12 text-foreground/80" strokeWidth={1.5} />
          </div>
          <h2 className="text-xl font-semibold tracking-tight">Application submitted</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
            Thank you. Your account application has been received and is now under review. Our
            compliance team will assess your profile and we will be in touch regarding the next
            steps.
          </p>
        </div>
        <div className="rounded-lg border border-border/30 bg-secondary/10 px-5 py-4 text-center">
          <p className="text-xs text-muted-foreground">
            Reference:{" "}
            <span className="font-mono text-foreground">{data?.id?.slice(0, 8).toUpperCase()}</span>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Submitted on{" "}
            {data?.submittedAt ? new Date(data.submittedAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            }) : "today"}
          </p>
        </div>
      </div>
    );
  }

  const fs = data?.financialSituation;
  const io = data?.investmentObjectives;
  const ie = data?.investmentExperience;
  const sow = data?.sourceOfWealth;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Step 9 of 9
        </p>
        <h2 className="text-xl font-semibold tracking-tight">Review your application</h2>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          Please review the information below before submitting. Use the edit links to amend any
          section. Once submitted, your application will be reviewed by our compliance team.
        </p>
      </div>

      <div className="space-y-4">
        <ReviewSection
          title="Personal information"
          step={2}
          onEdit={onGoTo}
          rows={[
            { label: "Legal first name", value: data?.legalFirstName },
            { label: "Legal last name", value: data?.legalLastName },
            { label: "Date of birth", value: data?.dateOfBirth ? new Date(data.dateOfBirth).toLocaleDateString("en-GB") : null },
            { label: "Nationality", value: data?.nationality },
            { label: "Country of residence", value: data?.residenceCountry },
          ]}
        />

        <ReviewSection
          title="Tax and residency"
          step={3}
          onEdit={onGoTo}
          rows={[
            { label: "Tax residency", value: data?.taxResidencyCountry },
            { label: "Tax ID number", value: data?.taxIdentificationNumber || "Not provided" },
            { label: "US person", value: data?.isUsPerson ?? false },
          ]}
        />

        <ReviewSection
          title="Financial situation"
          step={4}
          onEdit={onGoTo}
          rows={[
            { label: "Net worth", value: label(fs?.netWorthBand) },
            { label: "Annual income", value: label(fs?.annualIncomeBand) },
            { label: "Liquid assets", value: label(fs?.liquidAssetsBand) },
          ]}
        />

        <ReviewSection
          title="Investment objectives"
          step={5}
          onEdit={onGoTo}
          rows={[
            { label: "Time horizon", value: label(io?.timeHorizon) },
            { label: "Primary goal", value: io?.primaryGoal },
            { label: "Purpose", value: io?.purposeOfInvesting },
          ]}
        />

        <ReviewSection
          title="Investment experience"
          step={6}
          onEdit={onGoTo}
          rows={[
            { label: "Years investing", value: label(ie?.yearsInvesting) },
            { label: "Equities", value: label(ie?.experienceEquities) },
            { label: "Bonds", value: label(ie?.experienceBonds) },
            { label: "Funds & ETFs", value: label(ie?.experienceFunds) },
            { label: "Derivatives", value: label(ie?.experienceDerivatives) },
          ]}
        />

        <ReviewSection
          title="Source of wealth"
          step={7}
          onEdit={onGoTo}
          rows={[
            { label: "Employment", value: sow?.sourceEmployment },
            { label: "Business ownership", value: sow?.sourceBusinessOwnership },
            { label: "Inheritance", value: sow?.sourceInheritance },
            { label: "Investments", value: sow?.sourceInvestments },
            { label: "Other", value: sow?.sourceOther },
          ]}
        />

        <ReviewSection
          title="Declarations"
          step={8}
          onEdit={onGoTo}
          rows={[
            { label: "Accuracy confirmed", value: data?.declarationConsent?.confirmedAccuracy },
            { label: "Risk acknowledged", value: data?.declarationConsent?.acknowledgedRisk },
            { label: "Terms consented", value: data?.declarationConsent?.consentedToTerms },
            { label: "Data processing", value: data?.declarationConsent?.consentedToDataProcessing },
          ]}
        />
      </div>

      {submitError && (
        <p className="text-sm text-red-400 rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3">
          {submitError}
        </p>
      )}

      <StepNav
        onBack={onBack}
        onNext={handleSubmit}
        nextLabel="Submit application"
        isLoading={isSaving}
        isLastStep
      />
    </div>
  );
}
