import { type Request, type Response, type NextFunction } from "express";
import { resolveSession, SESSION_COOKIE_NAME } from "../lib/session.js";
import { writeAuditLog } from "../lib/audit.js";
import type { SessionUser } from "../lib/session.js";

// Augment the Express Request type with the current session user
declare global {
  namespace Express {
    interface Request {
      sessionUser?: SessionUser;
      sessionToken?: string;
    }
  }
}

/**
 * Attempts to resolve the session from the cookie.
 * If valid, attaches `req.sessionUser` and `req.sessionToken`.
 * Does NOT block unauthenticated requests — use requireAuth for that.
 */
export async function attachSession(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (token) {
    const user = await resolveSession(token);
    if (user) {
      req.sessionUser = user;
      req.sessionToken = token;
    }
  }
  next();
}

/**
 * Requires a valid authenticated session.
 * Logs unauthorized route attempts and responds with 401.
 */
export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.sessionUser) {
    writeAuditLog("UNAUTHORIZED_ROUTE_ATTEMPT", {
      req,
      metadata: { path: req.path, method: req.method },
    });
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  next();
}

type AllowedRole = "SUPER_ADMIN" | "ADMIN" | "ADVISER" | "CLIENT" | "READ_ONLY";

const ROLE_HIERARCHY: Record<AllowedRole, number> = {
  READ_ONLY: 0,
  CLIENT: 1,
  ADVISER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
};

/**
 * Requires the session user to have at least the given role level.
 * Logs role denial events and responds with 403.
 */
export function requireRole(...allowedRoles: AllowedRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.sessionUser;
    if (!user) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }

    const userLevel = ROLE_HIERARCHY[user.role as AllowedRole] ?? -1;
    const hasAccess = allowedRoles.some(
      (role) => userLevel >= ROLE_HIERARCHY[role]
    );

    if (!hasAccess) {
      writeAuditLog("ROLE_DENIED", {
        actorUserId: user.id,
        req,
        metadata: {
          path: req.path,
          userRole: user.role,
          requiredRoles: allowedRoles,
        },
      });
      res.status(403).json({ error: "Access denied." });
      return;
    }

    next();
  };
}
