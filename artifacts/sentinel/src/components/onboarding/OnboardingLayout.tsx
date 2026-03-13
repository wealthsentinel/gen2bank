import { Hexagon, LogOut } from "lucide-react";
import { Link } from "wouter";
import type { ReactNode } from "react";
import { ProgressIndicator } from "./ProgressIndicator";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";

interface Props {
  children: ReactNode;
  currentStep: number;
  completedStep: number;
  onGoTo?: (step: number) => void;
}

export function OnboardingLayout({ children, currentStep, completedStep, onGoTo }: Props) {
  const { logout } = useAuth();
  const [, navigate] = useLocation();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-5xl px-6 flex h-14 items-center justify-between">
          <Link href="/app" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
            <span className="text-sm font-semibold tracking-tight">Sentinel</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground hidden sm:block">
              Account application
            </span>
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

      {/* Progress */}
      <div className="border-b border-border/30 bg-background/50">
        <div className="mx-auto max-w-5xl px-6 py-5">
          <ProgressIndicator
            currentStep={currentStep}
            completedStep={completedStep}
            onGoTo={onGoTo}
          />
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 mx-auto w-full max-w-2xl px-6 py-10">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border/30 py-4">
        <div className="mx-auto max-w-5xl px-6">
          <p className="text-[11px] text-muted-foreground/50 text-center leading-relaxed">
            Sentinel by Gen2. All information submitted is held securely and used solely for
            account suitability purposes. Gen2 Holdings is not authorised by the FCA. This
            platform does not constitute financial advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
