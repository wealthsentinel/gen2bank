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
  SUPER_ADMIN: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  ADMIN: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  ADVISER: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  CLIENT: "bg-secondary text-secondary-foreground border-border/40",
  READ_ONLY: "bg-muted text-muted-foreground border-border/30",
};

export function RoleBadge({ role, className = "" }: RoleBadgeProps) {
  const label = ROLE_LABELS[role] ?? role;
  const colours = ROLE_COLOURS[role] ?? ROLE_COLOURS.CLIENT;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${colours} ${className}`}
    >
      {label}
    </span>
  );
}
