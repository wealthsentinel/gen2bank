import { Link } from "wouter";
import { Hexagon, LogOut, User, ArrowRight, ClipboardList } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleBadge } from "@/components/auth/RoleBadge";
import { displayName } from "@/lib/auth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";

interface OnboardingStatus {
  status: string;
  currentStep: number;
}

function AppShell() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [onboarding, setOnboarding] = useState<OnboardingStatus | null>(null);

  useEffect(() => {
    fetch("/api/onboarding/me", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => {
        if (d.id) setOnboarding({ status: d.status, currentStep: d.currentStep });
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const onboardingComplete = onboarding?.status === "SUBMITTED" || onboarding?.status === "APPROVED";
  const onboardingInProgress = onboarding && !onboardingComplete;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top bar */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-6 flex h-14 items-center justify-between">
          <div className="flex items-center gap-2">
            <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
            <span className="text-sm font-semibold tracking-tight">Sentinel</span>
          </div>
          <div className="flex items-center gap-4">
            {user && <RoleBadge role={user.role} />}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">{displayName(user)}</span>
            </div>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-12">
        <div className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back{user?.firstName ? `, ${user.firstName}` : ""}.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your Sentinel platform access is active.
          </p>
        </div>

        {/* Status cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Account</p>
            <p className="mt-1.5 text-sm font-medium text-foreground">{user?.email}</p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Access level</p>
            <div className="mt-1.5">
              {user && <RoleBadge role={user.role} />}
            </div>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Platform</p>
            <p className="mt-1.5 text-sm font-medium text-foreground">Sentinel by Gen2</p>
          </div>
        </div>

        {/* Onboarding CTA — shown if not yet submitted */}
        {!onboardingComplete && (
          <div className="mt-8">
            <div className="rounded-lg border border-border/50 bg-card p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-0.5">
                  <ClipboardList className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {onboardingInProgress
                      ? "Complete your account application"
                      : "Begin your account application"}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                    {onboardingInProgress
                      ? `Your application is in progress (step ${onboarding.currentStep} of 9). You can pick up where you left off at any time.`
                      : "To access the full platform, please complete your investor account application. This takes approximately 10–15 minutes."}
                  </p>
                  {onboardingInProgress && (
                    <div className="mt-3 flex items-center gap-2">
                      <div className="flex-1 h-1 bg-border/30 rounded-full max-w-32">
                        <div
                          className="h-full bg-foreground/50 rounded-full transition-all"
                          style={{ width: `${((onboarding.currentStep - 1) / 8) * 100}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        Step {onboarding.currentStep} of 9
                      </span>
                    </div>
                  )}
                </div>
                <Link
                  href="/app/onboarding"
                  className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-xs font-medium text-background hover:bg-foreground/90 transition-all"
                >
                  {onboardingInProgress ? "Continue" : "Start"}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Submitted notice */}
        {onboardingComplete && (
          <div className="mt-8 rounded-lg border border-border/30 bg-secondary/10 px-5 py-4">
            <p className="text-sm font-medium text-foreground">Application submitted</p>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Your account application has been submitted and is under review. Our team will be in
              touch regarding approval and next steps.
            </p>
          </div>
        )}

        {/* Admin links */}
        {user && (user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
          <div className="mt-6 flex gap-4">
            <Link
              href="/admin"
              className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
            >
              Admin area →
            </Link>
            <Link
              href="/admin/onboarding"
              className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
            >
              Onboarding admin →
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AppPage() {
  return (
    <ProtectedRoute>
      <AppShell />
    </ProtectedRoute>
  );
}
