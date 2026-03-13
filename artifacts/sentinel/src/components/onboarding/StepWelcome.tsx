import { ShieldCheck, Clock, FileText, Eye } from "lucide-react";
import { StepNav } from "./StepNav";

interface Props {
  onNext: () => void;
}

const pillars = [
  {
    icon: FileText,
    title: "What we ask",
    body: "We collect personal, financial, and investment information to assess whether the platform is suitable for your circumstances.",
  },
  {
    icon: ShieldCheck,
    title: "Why we ask",
    body: "UK regulatory principles require platforms to understand their clients before providing investment-related services.",
  },
  {
    icon: Clock,
    title: "How long it takes",
    body: "The process takes approximately 10–15 minutes. You can save your progress and return at any time.",
  },
  {
    icon: Eye,
    title: "How it is used",
    body: "Your information is held securely and reviewed by our compliance team before your account is approved.",
  },
];

export function StepWelcome({ onNext }: Props) {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
          Account application
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Before we begin
        </h1>
        <p className="mt-3 text-sm text-muted-foreground leading-relaxed max-w-lg">
          To ensure the platform is appropriate for your circumstances, we will ask a number of
          questions about your financial situation, investment experience, and objectives. Please
          answer as accurately as possible.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {pillars.map((p) => (
          <div key={p.title} className="rounded-lg border border-border/40 bg-card p-5">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-0.5">
                <p.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{p.title}</p>
                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{p.body}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-border/30 bg-secondary/10 px-5 py-4">
        <p className="text-xs text-muted-foreground leading-relaxed">
          <span className="font-medium text-foreground">Important: </span>
          Gen2 Holdings is not authorised or regulated by the Financial Conduct Authority. This
          platform does not provide financial advice. All information you provide is used solely to
          assess account suitability and is processed in accordance with our privacy policy.
        </p>
      </div>

      <StepNav onNext={onNext} nextLabel="Begin application" />
    </div>
  );
}
