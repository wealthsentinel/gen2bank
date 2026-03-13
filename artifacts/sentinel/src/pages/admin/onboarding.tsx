import { useEffect, useState } from "react";
import { Hexagon, LogOut, Users, Clock, CheckCircle2, FileText } from "lucide-react";
import { Link, useLocation } from "wouter";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";

interface OnboardingProfile {
  id: string;
  userId: string;
  status: string;
  currentStep: number;
  legalFirstName: string | null;
  legalLastName: string | null;
  residenceCountry: string | null;
  submittedAt: string | null;
  createdAt: string;
  userEmail: string | null;
  userFirstName: string | null;
  userLastName: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  DRAFT: { label: "In progress", color: "text-muted-foreground border-border/40" },
  SUBMITTED: { label: "Submitted", color: "text-blue-400 border-blue-500/30 bg-blue-500/5" },
  UNDER_REVIEW: { label: "Under review", color: "text-yellow-400 border-yellow-500/30 bg-yellow-500/5" },
  APPROVED: { label: "Approved", color: "text-green-400 border-green-500/30 bg-green-500/5" },
  REJECTED: { label: "Rejected", color: "text-red-400 border-red-500/30 bg-red-500/5" },
};

function statusConfig(status: string) {
  return STATUS_CONFIG[status] ?? { label: status, color: "text-muted-foreground border-border/40" };
}

function AdminOnboardingShell() {
  const { logout } = useAuth();
  const [, navigate] = useLocation();
  const [profiles, setProfiles] = useState<OnboardingProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  useEffect(() => {
    fetch("/api/admin/onboarding", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d.error) throw new Error(d.error);
        setProfiles(d.profiles ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  const submitted = profiles.filter((p) => p.status === "SUBMITTED").length;
  const draft = profiles.filter((p) => p.status === "DRAFT").length;
  const approved = profiles.filter((p) => p.status === "APPROVED").length;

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
            <span className="text-xs font-medium text-muted-foreground">Admin — Onboarding</span>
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

      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-10 space-y-8">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/60 mb-3">
            Administration
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Onboarding applications</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View and manage investor account applications submitted through the platform.
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <FileText className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Total</p>
            </div>
            <p className="text-2xl font-semibold">{profiles.length}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Applications</p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <Clock className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Pending review</p>
            </div>
            <p className="text-2xl font-semibold">{submitted}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Submitted</p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <CheckCircle2 className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Approved</p>
            </div>
            <p className="text-2xl font-semibold">{approved}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Accounts</p>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <div className="rounded-lg border border-border/40 p-12 text-center text-sm text-muted-foreground">
            Loading applications…
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-6 text-sm text-red-400">
            {error}
          </div>
        ) : profiles.length === 0 ? (
          <div className="rounded-lg border border-border/40 bg-card p-12 text-center">
            <Users className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" strokeWidth={1} />
            <p className="text-sm font-medium text-foreground">No applications yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Applications will appear here once investors begin or complete onboarding.
            </p>
          </div>
        ) : (
          <div className="rounded-lg border border-border/40 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/30 bg-secondary/10">
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Investor
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Legal name
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Status
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Progress
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Submitted
                    </th>
                    <th className="px-5 py-3 text-left text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                      Started
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {profiles.map((p) => {
                    const cfg = statusConfig(p.status);
                    const legalName =
                      p.legalFirstName || p.legalLastName
                        ? `${p.legalFirstName ?? ""} ${p.legalLastName ?? ""}`.trim()
                        : "—";
                    const displayName =
                      p.userFirstName || p.userLastName
                        ? `${p.userFirstName ?? ""} ${p.userLastName ?? ""}`.trim()
                        : p.userEmail ?? "Unknown";

                    return (
                      <tr key={p.id} className="hover:bg-secondary/5 transition-colors">
                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-foreground">{displayName}</p>
                          <p className="text-xs text-muted-foreground">{p.userEmail ?? "—"}</p>
                        </td>
                        <td className="px-5 py-4 text-sm text-foreground">{legalName}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${cfg.color}`}
                          >
                            {cfg.label}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1 bg-border/30 rounded-full max-w-20">
                              <div
                                className="h-full bg-foreground/40 rounded-full"
                                style={{
                                  width: `${((p.currentStep - 1) / 8) * 100}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs text-muted-foreground whitespace-nowrap">
                              {p.status === "SUBMITTED" ? "Complete" : `Step ${p.currentStep}/9`}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          {p.submittedAt
                            ? new Date(p.submittedAt).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "—"}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <Link
            href="/admin"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to admin
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function AdminOnboardingPage() {
  return (
    <ProtectedRoute requiredRoles={["ADMIN", "SUPER_ADMIN"]}>
      <AdminOnboardingShell />
    </ProtectedRoute>
  );
}
