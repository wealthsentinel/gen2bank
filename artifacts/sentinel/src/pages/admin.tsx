import { Link } from "wouter";
import { Hexagon, ShieldCheck, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleBadge } from "@/components/auth/RoleBadge";
import { displayName } from "@/lib/auth";
import { useLocation } from "wouter";

function AdminShell() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Top bar */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-6 flex h-14 items-center justify-between">
          <div className="flex items-center gap-3">
            <Hexagon className="h-5 w-5 text-primary" strokeWidth={2.5} />
            <span className="text-sm font-semibold tracking-tight">Sentinel</span>
            <span className="text-border/50">|</span>
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Admin</span>
          </div>
          <div className="flex items-center gap-4">
            {user && <RoleBadge role={user.role} />}
            <div className="text-sm text-muted-foreground hidden sm:block">
              {displayName(user)}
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
        <div className="mb-10 flex items-start gap-4">
          <div className="mt-0.5 inline-flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md border border-border/40 bg-secondary/50">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Admin area</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Restricted to authorised platform administrators.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Authenticated as</p>
            <p className="mt-1.5 text-sm font-medium">{displayName(user)}</p>
            <p className="text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <div className="rounded-lg border border-border/50 bg-card p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">Permission level</p>
            <div className="mt-1.5">{user && <RoleBadge role={user.role} />}</div>
          </div>
        </div>

        {/* Admin navigation */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/admin/onboarding"
            className="block rounded-lg border border-border/50 bg-card p-5 hover:border-border/80 transition-colors"
          >
            <p className="text-sm font-semibold text-foreground">Onboarding applications</p>
            <p className="mt-1 text-xs text-muted-foreground">
              View and manage investor account applications and their compliance status.
            </p>
          </Link>
          <div className="rounded-lg border border-border/30 bg-card/50 p-5 opacity-50 cursor-not-allowed">
            <p className="text-sm font-semibold text-foreground">Audit log</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Review platform audit events and security activity. Available in a future sprint.
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href="/app"
            className="inline-flex items-center text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground transition-colors"
          >
            ← Back to platform
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <ProtectedRoute requiredRoles={["ADMIN", "SUPER_ADMIN"]}>
      <AdminShell />
    </ProtectedRoute>
  );
}
