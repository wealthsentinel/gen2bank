import { Link } from "wouter";
import { ShieldOff, Lock } from "lucide-react";

interface ProtectedRouteNoticeProps {
  type?: "unauthenticated" | "forbidden";
}

export function ProtectedRouteNotice({
  type = "unauthenticated",
}: ProtectedRouteNoticeProps) {
  const isUnauth = type === "unauthenticated";

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <div className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border/40 bg-secondary/40">
          {isUnauth ? (
            <Lock className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ShieldOff className="h-5 w-5 text-muted-foreground" />
          )}
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {isUnauth ? "Authentication required" : "Access denied"}
        </h1>

        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
          {isUnauth
            ? "You must be signed in to view this page."
            : "You do not have permission to access this area."}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {isUnauth && (
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-border/60 bg-transparent px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary/40"
          >
            Return to home
          </Link>
        </div>
      </div>
    </div>
  );
}
