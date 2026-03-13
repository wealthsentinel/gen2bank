import type { ReactNode } from "react";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
}

export function AuthCard({ children, className = "" }: AuthCardProps) {
  return (
    <div className={`rounded-lg border border-border/60 bg-card p-6 shadow-sm ${className}`}>
      {children}
    </div>
  );
}
