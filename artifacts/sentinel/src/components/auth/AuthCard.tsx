import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AuthCardProps {
  children: ReactNode;
  className?: string;
}

export function AuthCard({ children, className }: AuthCardProps) {
  return (
    <div className={cn("rounded-lg border border-border/60 bg-card p-6 shadow-sm", className)}>
      {children}
    </div>
  );
}
