import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", [
  "SUPER_ADMIN",
  "ADMIN",
  "ADVISER",
  "CLIENT",
  "READ_ONLY",
]);

export const accountTypeEnum = pgEnum("account_type", [
  "ISA",
  "GIA",
  "SIPP",
  "JISA",
  "LISA",
  "BOND",
  "PENSION",
  "OFFSHORE",
  "OTHER",
]);

export const riskBandEnum = pgEnum("risk_band", [
  "VERY_LOW",
  "LOW",
  "MEDIUM_LOW",
  "MEDIUM",
  "MEDIUM_HIGH",
  "HIGH",
  "VERY_HIGH",
]);

export const auditEventTypeEnum = pgEnum("audit_event_type", [
  "USER_CREATED",
  "USER_UPDATED",
  "USER_DELETED",
  "LOGIN",
  "LOGOUT",
  "PASSWORD_CHANGED",
  "PROFILE_UPDATED",
  "ACCOUNT_CREATED",
  "ACCOUNT_UPDATED",
  "PORTFOLIO_CREATED",
  "PORTFOLIO_UPDATED",
  "RISK_ASSESSMENT_COMPLETED",
  "RISK_ASSESSMENT_CREATED",
  "DOCUMENT_UPLOADED",
  "ADMIN_ACTION",
  "SIGN_UP_SUCCESS",
  "SIGN_UP_DUPLICATE_EMAIL",
  "SIGN_IN_SUCCESS",
  "SIGN_IN_FAILURE",
  "SIGN_OUT",
  "UNAUTHORIZED_ROUTE_ATTEMPT",
  "ROLE_DENIED",
  "ACCOUNT_LOCKED",
  "ONBOARDING_STEP_COMPLETED",
  "ONBOARDING_SUBMITTED",
]);
