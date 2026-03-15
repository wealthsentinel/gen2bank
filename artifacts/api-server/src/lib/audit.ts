import { db } from "@workspace/db";
import { auditLogsTable } from "@workspace/db/schema";
import type { Request } from "express";

export type AuditEvent =
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_DELETED"
  | "LOGIN"
  | "LOGOUT"
  | "PASSWORD_CHANGED"
  | "PROFILE_UPDATED"
  | "ACCOUNT_CREATED"
  | "ACCOUNT_UPDATED"
  | "PORTFOLIO_CREATED"
  | "PORTFOLIO_UPDATED"
  | "RISK_ASSESSMENT_COMPLETED"
  | "RISK_ASSESSMENT_CREATED"
  | "DOCUMENT_UPLOADED"
  | "ADMIN_ACTION"
  | "SIGN_UP_SUCCESS"
  | "SIGN_UP_DUPLICATE_EMAIL"
  | "SIGN_IN_SUCCESS"
  | "SIGN_IN_FAILURE"
  | "SIGN_OUT"
  | "UNAUTHORIZED_ROUTE_ATTEMPT"
  | "ROLE_DENIED"
  | "ACCOUNT_LOCKED"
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
    eventType: event,
    actorUserId: ctx.actorUserId ?? null,
    subjectUserId: ctx.subjectUserId ?? null,
    resourceType: ctx.resourceType ?? null,
    resourceId: ctx.resourceId ?? null,
    metadata: ctx.metadata ? ctx.metadata : null,
    ipAddress: ctx.req?.ip ?? null,
    userAgent: ctx.req?.headers?.["user-agent"] ?? null,
  };

  db.insert(auditLogsTable)
    .values(entry)
    .catch((err: unknown) => {
      console.error("[audit] Failed to write audit log:", err);
    });
}
