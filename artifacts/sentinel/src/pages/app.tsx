import { Link } from "wouter";
import { Hexagon, LogOut, User } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { RoleBadge } from "@/components/auth/RoleBadge";
import { displayName } from "@/lib/auth";
import { useLocation } from "wouter";

function AppShell() {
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

        {/* Sprint 2 notice */}
        <div className="mt-10 rounded-lg border border-border/30 bg-secondary/10 px-5 py-4">
          <p className="text-sm font-medium text-foreground">Sprint 2 — Platform shell</p>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            Authentication and session management are active. Portfolio, risk assessment, and adviser tooling will be available in subsequent sprints.
          </p>
        </div>

        {/* Admin link — only shown to admins */}
        {user && (user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
          <div className="mt-4">
            <Link
              href="/admin"
              className="inline-flex items-center text-sm font-medium text-primary underline underline-offset-4 hover:opacity-80 transition-opacity"
            >
              Open admin area →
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
