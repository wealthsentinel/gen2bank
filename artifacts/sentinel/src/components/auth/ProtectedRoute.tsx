import type { ReactNode } from "react";
import { Redirect } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { hasRole } from "@/lib/auth";
import type { UserRole } from "@/lib/auth";
import { ProtectedRouteNotice } from "./ProtectedRouteNotice";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRoles?: UserRole[];
}

/**
 * Wraps a route to require authentication (and optionally a specific role).
 * - Unauthenticated: redirects to /login
 * - Wrong role: shows an access-denied notice
 * - Loading: shows a neutral loading state
 */
export function ProtectedRoute({ children, requiredRoles }: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="h-5 w-5 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (requiredRoles && requiredRoles.length > 0) {
    if (!hasRole(user, ...requiredRoles)) {
      return <ProtectedRouteNotice type="forbidden" />;
    }
  }

  return <>{children}</>;
}
