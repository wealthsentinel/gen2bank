// Auth utility — client-side helpers for auth state and API calls.
// Session truth lives server-side; this is a thin wrapper around /api/auth/*.

export interface AuthUser {
  id: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
}

export type UserRole = "SUPER_ADMIN" | "ADMIN" | "ADVISER" | "CLIENT" | "READ_ONLY";

// Role hierarchy — higher number = more access
const ROLE_LEVELS: Record<UserRole, number> = {
  READ_ONLY: 0,
  CLIENT: 1,
  ADVISER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

export function hasRole(user: AuthUser | null, ...roles: UserRole[]): boolean {
  if (!user) return false;
  const level = ROLE_LEVELS[user.role as UserRole] ?? -1;
  return roles.some((r) => level >= ROLE_LEVELS[r]);
}

export function isAdmin(user: AuthUser | null): boolean {
  return hasRole(user, "ADMIN", "SUPER_ADMIN");
}

export function displayName(user: AuthUser | null): string {
  if (!user) return "";
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`;
  if (user.firstName) return user.firstName;
  return user.email;
}

// TODO Sprint 3: add isMfaVerified(), requiresMfaElevation(), trustedDevice checks here
