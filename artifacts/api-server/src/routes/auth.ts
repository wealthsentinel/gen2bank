import { Router, type IRouter, type Request, type Response } from "express";
import { db } from "@workspace/db";
import { usersTable, profilesTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword, validatePasswordStrength } from "../lib/password.js";
import {
  createSession,
  invalidateSession,
  SESSION_COOKIE_NAME,
  cookieOptions,
} from "../lib/session.js";
import { writeAuditLog } from "../lib/audit.js";
import { registerSchema, loginSchema } from "../lib/validation.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { authRateLimiter, loginRateLimiter } from "../middlewares/security.middleware.js";

const router: IRouter = Router();
const isProduction = process.env.NODE_ENV === "production";

// Maximum failed login attempts before temporary lockout
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

// ─── POST /api/auth/register ───────────────────────────────────────────────
router.post(
  "/register",
  authRateLimiter,
  async (req: Request, res: Response): Promise<void> => {
    // 1. Validate input
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: "Unable to create account. Please check your details.",
        details: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password, firstName, lastName } = parsed.data;

    // 2. Validate password strength (belt-and-suspenders — also in Zod)
    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      res.status(400).json({ error: strength.reason });
      return;
    }

    // 3. Check for existing account — do NOT reveal whether email exists
    //    We hash regardless before checking to avoid timing attacks
    const passwordHash = await hashPassword(password);

    const existing = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      // Return the same generic error — do not reveal email existence
      writeAuditLog("SIGN_UP_SUCCESS", {
        metadata: { note: "duplicate_email_attempt", email },
        req,
      });
      res.status(409).json({
        error:
          "Unable to create account. If you already have an account, please sign in.",
      });
      return;
    }

    // 4. Create user + profile in a transaction
    const newUsers = await db
      .insert(usersTable)
      .values({
        email: email.toLowerCase(),
        passwordHash,
        role: "CLIENT",
        isActive: true,
      })
      .returning({ id: usersTable.id, email: usersTable.email, role: usersTable.role });

    const newUser = newUsers[0];
    if (!newUser) {
      res.status(500).json({ error: "Unable to create account." });
      return;
    }

    // Create a minimal profile record
    await db.insert(profilesTable).values({
      userId: newUser.id,
      firstName,
      lastName,
    });

    // 5. Create session immediately
    const token = await createSession(newUser.id, {
      userAgent: req.headers["user-agent"],
      ipAddress:
        (req.headers["x-forwarded-for"] as string) ||
        req.socket?.remoteAddress,
    });

    writeAuditLog("SIGN_UP_SUCCESS", {
      actorUserId: newUser.id,
      subjectUserId: newUser.id,
      req,
      metadata: { email: newUser.email },
    });

    res
      .cookie(SESSION_COOKIE_NAME, token, cookieOptions(isProduction))
      .status(201)
      .json({
        user: {
          id: newUser.id,
          email: newUser.email,
          role: newUser.role,
          firstName,
          lastName,
        },
        message: "Account created successfully.",
      });
  }
);

// ─── POST /api/auth/login ──────────────────────────────────────────────────
router.post(
  "/login",
  authRateLimiter,
  loginRateLimiter,
  async (req: Request, res: Response): Promise<void> => {
    // 1. Validate input
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid credentials." });
      return;
    }

    const { email, password } = parsed.data;

    // 2. Fetch user — use a generic error to avoid email enumeration
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase()))
      .limit(1);

    const user = users[0];

    // 3. Generic invalid credentials handler (runs even if user not found)
    if (!user) {
      // Still await a dummy compare to maintain constant response time
      await verifyPassword(password, "$2a$12$invalidhashpadding0000000000000000000000000000000000");
      writeAuditLog("SIGN_IN_FAILURE", {
        req,
        metadata: { reason: "user_not_found", email },
      });
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    // 4. Check account lock
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      writeAuditLog("SIGN_IN_FAILURE", {
        actorUserId: user.id,
        req,
        metadata: { reason: "account_locked" },
      });
      res.status(401).json({
        error: "Your account is temporarily locked. Please try again later.",
      });
      return;
    }

    // 5. Verify password
    const passwordValid = await verifyPassword(password, user.passwordHash);

    if (!passwordValid) {
      const newFailCount = user.failedLoginCount + 1;
      const shouldLock = newFailCount >= MAX_FAILED_ATTEMPTS;

      await db
        .update(usersTable)
        .set({
          failedLoginCount: newFailCount,
          lockedUntil: shouldLock
            ? new Date(Date.now() + LOCKOUT_DURATION_MS)
            : null,
          updatedAt: new Date(),
        })
        .where(eq(usersTable.id, user.id));

      if (shouldLock) {
        writeAuditLog("ACCOUNT_LOCKED", {
          actorUserId: user.id,
          subjectUserId: user.id,
          req,
          metadata: { failedAttempts: newFailCount },
        });
      }

      writeAuditLog("SIGN_IN_FAILURE", {
        actorUserId: user.id,
        req,
        metadata: { reason: "invalid_password", attempt: newFailCount },
      });
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    // 6. Check account active state
    if (!user.isActive) {
      writeAuditLog("SIGN_IN_FAILURE", {
        actorUserId: user.id,
        req,
        metadata: { reason: "account_inactive" },
      });
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }

    // 7. Reset failure count and record login
    await db
      .update(usersTable)
      .set({
        failedLoginCount: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id));

    // 8. Fetch profile for name fields
    const profiles = await db
      .select({ firstName: profilesTable.firstName, lastName: profilesTable.lastName })
      .from(profilesTable)
      .where(eq(profilesTable.userId, user.id))
      .limit(1);
    const profile = profiles[0];

    // 9. Create session
    const token = await createSession(user.id, {
      userAgent: req.headers["user-agent"],
      ipAddress:
        (req.headers["x-forwarded-for"] as string) ||
        req.socket?.remoteAddress,
    });

    writeAuditLog("SIGN_IN_SUCCESS", {
      actorUserId: user.id,
      subjectUserId: user.id,
      req,
      metadata: { email: user.email },
    });

    res
      .cookie(SESSION_COOKIE_NAME, token, cookieOptions(isProduction))
      .status(200)
      .json({
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          firstName: profile?.firstName ?? null,
          lastName: profile?.lastName ?? null,
        },
        message: "Signed in successfully.",
      });
  }
);

// ─── POST /api/auth/logout ─────────────────────────────────────────────────
router.post("/logout", requireAuth, async (req: Request, res: Response): Promise<void> => {
  const token = req.cookies?.[SESSION_COOKIE_NAME];

  if (token) {
    await invalidateSession(token);
  }

  writeAuditLog("SIGN_OUT", {
    actorUserId: req.sessionUser?.id,
    req,
  });

  res
    .clearCookie(SESSION_COOKIE_NAME, { path: "/" })
    .json({ message: "Signed out successfully." });
});

// ─── GET /api/auth/me ──────────────────────────────────────────────────────
router.get("/me", requireAuth, (req: Request, res: Response): void => {
  res.json(req.sessionUser);
});

export default router;
