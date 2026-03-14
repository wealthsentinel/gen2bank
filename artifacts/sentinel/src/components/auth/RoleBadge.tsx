import { cn } from "@/lib/utils";

interface RoleBadgeProps {
  role: string;
  className?: string;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  ADVISER: "Adviser",
  CLIENT: "Client",
  READ_ONLY: "Read Only",
};

const ROLE_COLOURS: Record<string, string> = {
  SUPER_ADMIN: "bg-accent text-accent-foreground border-border/20",
  ADMIN: "bg-primary/10 text-primary border-primary/20",
  ADVISER: "bg-success/10 text-success border-success/20",
  CLIENT: "bg-secondary text-secondary-foreground border-border/40",
  READ_ONLY: "bg-muted text-muted-foreground border-border/30",
};

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const label = ROLE_LABELS[role] ?? role;
  const colours = ROLE_COLOURS[role] ?? ROLE_COLOURS.CLIENT;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        colours,
        className
      )}
    >
      {label}
    </span>
  );
}
