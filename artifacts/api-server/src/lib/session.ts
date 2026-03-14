import { randomBytes, createHash } from "crypto";
import { db } from "@workspace/db";
import { sessionsTable, usersTable } from "@workspace/db/schema";
import { eq, and } from "drizzle-orm";

// Session cookie configuration
export const SESSION_COOKIE_NAME = "sentinel_session";
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface SessionUser {
  id: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
}

function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
  meta: { userAgent?: string; ipAddress?: string }
): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await db.insert(sessionsTable).values({
    userId,
    token: hashToken(token),
    userAgent: meta.userAgent ?? null,
    ipAddress: meta.ipAddress ?? null,
    expiresAt,
    isActive: true,
    mfaVerified: false,
  });

  return token;
}

export async function resolveSession(token: string): Promise<SessionUser | null> {
  const now = new Date();

  const rows = await db
    .select({
      sessionId: sessionsTable.id,
      sessionActive: sessionsTable.isActive,
      sessionExpires: sessionsTable.expiresAt,
      userId: usersTable.id,
      email: usersTable.email,
      role: usersTable.role,
      isActive: usersTable.isActive,
    })
    .from(sessionsTable)
    .innerJoin(usersTable, eq(sessionsTable.userId, usersTable.id))
    .where(
      and(
        eq(sessionsTable.token, hashToken(token)),
        eq(sessionsTable.isActive, true),
        eq(usersTable.isActive, true)
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  // Check expiry
  if (row.sessionExpires < now) {
    await invalidateSession(token);
    return null;
  }

  db.update(sessionsTable)
    .set({ lastSeenAt: now })
    .where(eq(sessionsTable.token, hashToken(token)))
    .catch(() => {});

  return {
    id: row.userId,
    email: row.email,
    role: row.role,
    firstName: null, // Populated from profiles in future sprints
    lastName: null,
  };
}

export async function invalidateSession(token: string): Promise<void> {
  await db
    .update(sessionsTable)
    .set({ isActive: false })
    .where(eq(sessionsTable.token, hashToken(token)));
}

export async function invalidateAllUserSessions(userId: string): Promise<void> {
  await db
    .update(sessionsTable)
    .set({ isActive: false })
    .where(eq(sessionsTable.userId, userId));
}

export function cookieOptions(isProduction: boolean) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    maxAge: SESSION_DURATION_MS / 1000, // seconds
    path: "/",
  };
}
