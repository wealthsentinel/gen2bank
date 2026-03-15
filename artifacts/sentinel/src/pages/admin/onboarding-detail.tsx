import { useEffect, useState } from "react";
import { Hexagon, LogOut, ArrowLeft, Shield, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Link, useLocation, useParams } from "wouter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";

interface Assessment {
  id: string;
  version: number;
  rawScore: number;
  assignedRiskBand: string;
  adviserOverrideRiskBand: string | null;
  adviserOverrideReason: string | null;
  breakdown: Record<string, { value: number; weight: number; weightedValue: number }>;
  isCurrentVersion: boolean;
  completedAt: string | null;
  createdAt: string;
}

interface ProfileData {
  id: string;
  userId: string;
  status: string;
  currentStep: number;
  legalFirstName: string | null;
  legalLastName: string | null;
  dateOfBirth: string | null;
  nationality: string | null;
  residenceCountry: string | null;
  taxResidencyCountry: string | null;
  taxIdentificationNumber: string | null;
  isUsPerson: boolean | null;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  userEmail: string | null;
  userFirstName: string | null;
  userLastName: string | null;
  financialSituation: Record<string, unknown> | null;
  investmentObjectives: Record<string, unknown> | null;
  investmentExperience: Record<string, unknown> | null;
  sourceOfWealth: Record<string, unknown> | null;
  declarationConsent: Record<string, unknown> | null;
}

const RISK_BAND_LABELS: Record<string, { label: string; color: string }> = {
  VERY_LOW: { label: "Very Low", color: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30" },
  LOW: { label: "Low", color: "text-green-400 bg-green-400/10 border-green-400/30" },
  MEDIUM_LOW: { label: "Medium Low", color: "text-lime-400 bg-lime-400/10 border-lime-400/30" },
  MEDIUM: { label: "Medium", color: "text-yellow-400 bg-yellow-400/10 border-yellow-400/30" },
  MEDIUM_HIGH: { label: "Medium High", color: "text-orange-400 bg-orange-400/10 border-orange-400/30" },
  HIGH: { label: "High", color: "text-red-400 bg-red-400/10 border-red-400/30" },
  VERY_HIGH: { label: "Very High", color: "text-red-500 bg-red-500/10 border-red-500/30" },
};

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "In progress", color: "text-muted-foreground border-border/40" },
  SUBMITTED: { label: "Submitted", color: "text-primary border-primary/30 bg-primary/5" },
  UNDER_REVIEW: { label: "Under review", color: "text-yellow-400 border-yellow-400/30 bg-yellow-400/5" },
  APPROVED: { label: "Approved", color: "text-emerald-400 border-emerald-400/30 bg-emerald-400/5" },
  REJECTED: { label: "Rejected", color: "text-destructive border-destructive/30 bg-destructive/5" },
};

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

const formatLabel = (key: string) =>
  key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border/40 bg-card">
      <div className="border-b border-border/30 px-5 py-3">
        <h3 className="text-sm font-medium">{title}</h3>
      </div>
      <div className="px-5 py-4">{children}</div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string | null | undefined | boolean }) {
  const display = typeof value === "boolean" ? (value ? "Yes" : "No") : (value ?? "—");
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-1">{label}</p>
      <p className="text-sm">{String(display)}</p>
    </div>
  );
}

const SKIP_FIELDS = new Set(["id", "onboardingProfileId", "createdAt", "updatedAt", "confirmedAt"]);

function DataSection({ title, data }: { title: string; data: Record<string, unknown> | null }) {
  if (!data) return null;
  const entries = Object.entries(data).filter(([k]) => !SKIP_FIELDS.has(k));
  if (entries.length === 0) return null;

  return (
    <Section title={title}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map(([key, val]) => (
          <Field key={key} label={formatLabel(key)} value={val == null ? null : String(val)} />
        ))}
      </div>
    </Section>
  );
}

function AdminOnboardingDetailShell() {
  const { logout } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const profileId = params.id;

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  async function fetchData() {
    try {
      const r = await fetch(`/api/admin/onboarding/${profileId}`, { credentials: "include" });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setProfile(d.profile);
      setAssessment(d.assessment ?? null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, [profileId]);

  async function updateStatus(newStatus: string) {
    setActionLoading(true);
    try {
      const r = await fetch(`/api/admin/onboarding/${profileId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error);
      setIsLoading(true);
      await fetchData();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An unexpected error occurred");
    } finally {
      setActionLoading(false);
    }
  }

  const statusCfg = profile ? STATUS_CONFIG[profile.status] ?? { label: profile.status, color: "" } : null;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b border-border/40 bg-background/95 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-6 flex h-14 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/app" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
              <span className="text-sm font-semibold tracking-tight">Sentinel</span>
            </Link>
            <span className="text-border/60">|</span>
            <span className="text-xs font-medium text-muted-foreground">Admin — Application Detail</span>
          </div>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-10 space-y-6">
        <Link
          href="/admin/onboarding"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to applications
        </Link>

        {isLoading ? (
          <div className="rounded-lg border border-border/40 p-12 text-center text-sm text-muted-foreground">
            Loading application…
          </div>
        ) : error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-6 text-sm text-destructive">
            {error}
          </div>
        ) : profile ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight">
                  {profile.legalFirstName && profile.legalLastName
                    ? `${profile.legalFirstName} ${profile.legalLastName}`
                    : profile.userEmail ?? "Unknown applicant"}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{profile.userEmail}</p>
              </div>
              {statusCfg && (
                <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${statusCfg.color}`}>
                  {statusCfg.label}
                </span>
              )}
            </div>

            {assessment && (
              <Section title="Risk Assessment">
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-6">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-1">Risk Band</p>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${
                          RISK_BAND_LABELS[assessment.assignedRiskBand]?.color ?? ""
                        }`}
                      >
                        <Shield className="h-3.5 w-3.5" />
                        {RISK_BAND_LABELS[assessment.assignedRiskBand]?.label ?? assessment.assignedRiskBand}
                      </span>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-1">Raw Score (bps)</p>
                      <p className="text-sm font-medium">{assessment.rawScore}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-1">Rule Version</p>
                      <p className="text-sm font-medium">v{assessment.version}</p>
                    </div>
                    {assessment.adviserOverrideRiskBand && (
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-1">Adviser Override</p>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${
                            RISK_BAND_LABELS[assessment.adviserOverrideRiskBand]?.color ?? ""
                          }`}
                        >
                          {RISK_BAND_LABELS[assessment.adviserOverrideRiskBand]?.label ?? assessment.adviserOverrideRiskBand}
                        </span>
                        {assessment.adviserOverrideReason && (
                          <p className="mt-1 text-xs text-muted-foreground">{assessment.adviserOverrideReason}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {assessment.breakdown && Object.keys(assessment.breakdown).length > 0 && (
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-muted-foreground/60 mb-2">
                        Per-dimension Breakdown
                      </p>
                      <div className="rounded-lg border border-border/30 overflow-hidden">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-border/30 bg-secondary/10">
                              <th className="px-4 py-2 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                                Dimension
                              </th>
                              <th className="px-4 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                                Value
                              </th>
                              <th className="px-4 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                                Weight
                              </th>
                              <th className="px-4 py-2 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                                Weighted
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/20">
                            {Object.entries(assessment.breakdown).map(([key, dim]) => (
                              <tr key={key} className="hover:bg-secondary/5">
                                <td className="px-4 py-2 text-sm">{formatLabel(key)}</td>
                                <td className="px-4 py-2 text-sm text-right font-mono">{dim.value}</td>
                                <td className="px-4 py-2 text-sm text-right font-mono text-muted-foreground">
                                  {(dim.weight * 100).toFixed(0)}%
                                </td>
                                <td className="px-4 py-2 text-sm text-right font-mono">{dim.weightedValue}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            )}

            {(profile.status === "SUBMITTED" || profile.status === "UNDER_REVIEW") && (
              <Section title="Actions">
                <div className="flex gap-3">
                  {profile.status === "SUBMITTED" && (
                    <button
                      onClick={() => updateStatus("UNDER_REVIEW")}
                      disabled={actionLoading}
                      className="inline-flex items-center gap-1.5 rounded-md bg-yellow-500/10 border border-yellow-500/30 px-4 py-2 text-sm font-medium text-yellow-400 transition-colors hover:bg-yellow-500/20 disabled:opacity-50"
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Begin Review
                    </button>
                  )}
                  {profile.status === "UNDER_REVIEW" && (
                    <>
                      <button
                        onClick={() => updateStatus("APPROVED")}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 px-4 py-2 text-sm font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => updateStatus("REJECTED")}
                        disabled={actionLoading}
                        className="inline-flex items-center gap-1.5 rounded-md bg-red-500/10 border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </Section>
            )}

            <Section title="Personal Information">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Legal First Name" value={profile.legalFirstName} />
                <Field label="Legal Last Name" value={profile.legalLastName} />
                <Field label="Date of Birth" value={profile.dateOfBirth} />
                <Field label="Nationality" value={profile.nationality} />
                <Field label="Country of Residence" value={profile.residenceCountry} />
              </div>
            </Section>

            <Section title="Tax & Residency">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Tax Residency Country" value={profile.taxResidencyCountry} />
                <Field label="Tax Identification Number" value={profile.taxIdentificationNumber} />
                <Field label="US Person" value={profile.isUsPerson} />
              </div>
            </Section>

            <DataSection title="Financial Situation" data={profile.financialSituation} />
            <DataSection title="Investment Objectives" data={profile.investmentObjectives} />
            <DataSection title="Investment Experience" data={profile.investmentExperience} />
            <DataSection title="Source of Wealth" data={profile.sourceOfWealth} />
            <DataSection title="Declarations & Consent" data={profile.declarationConsent} />
          </>
        ) : null}
      </main>
    </div>
  );
}

export default function AdminOnboardingDetailPage() {
  return (
    <ProtectedRoute requiredRoles={["ADMIN", "SUPER_ADMIN"]}>
      <AdminOnboardingDetailShell />
    </ProtectedRoute>
  );
}
