import { db } from "@workspace/db";
import { auditLogsTable } from "@workspace/db/schema";
import type { Request } from "express";

export type AuditEvent =
  | "SIGN_UP_SUCCESS"
  | "SIGN_IN_SUCCESS"
  | "SIGN_IN_FAILURE"
  | "SIGN_OUT"
  | "UNAUTHORIZED_ROUTE_ATTEMPT"
  | "ROLE_DENIED"
  | "ACCOUNT_LOCKED"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "ADMIN_ACTION"
  | "ONBOARDING_STEP_COMPLETED"
  | "ONBOARDING_SUBMITTED";

interface AuditContext {
  actorUserId?: string;
  subjectUserId?: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: Record<string, unknown>;
  req?: Request;
}

/**
 * Write an audit log entry. Fire-and-forget — logs failures to stderr
 * but never throws, so auth flows are never blocked by logging errors.
 */
export function writeAuditLog(event: AuditEvent, ctx: AuditContext = {}): void {
  const entry = {
    eventType: event as any,
    actorUserId: ctx.actorUserId ?? null,
    subjectUserId: ctx.subjectUserId ?? null,
    resourceType: ctx.resourceType ?? null,
    resourceId: ctx.resourceId ?? null,
    metadata: ctx.metadata ? ctx.metadata : null,
    ipAddress: ctx.req
      ? ((ctx.req.headers["x-forwarded-for"] as string) ||
          ctx.req.socket?.remoteAddress ||
          null)
      : null,
    userAgent: ctx.req?.headers?.["user-agent"] ?? null,
  };

  db.insert(auditLogsTable)
    .values(entry)
    .catch((err: unknown) => {
      console.error("[audit] Failed to write audit log:", err);
    });
}
