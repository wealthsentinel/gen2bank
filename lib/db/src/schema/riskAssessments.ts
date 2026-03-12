import { pgTable, uuid, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { riskBandEnum } from "./enums";
import { usersTable } from "./users";

export const riskAssessmentsTable = pgTable("risk_assessments", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "restrict" }),
  version: integer("version").notNull().default(1),
  responsesJson: text("responses_json"),
  rawScore: integer("raw_score"),
  assignedRiskBand: riskBandEnum("assigned_risk_band").notNull(),
  adviserOverrideRiskBand: riskBandEnum("adviser_override_risk_band"),
  adviserOverrideReason: text("adviser_override_reason"),
  isCurrentVersion: boolean("is_current_version").notNull().default(true),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRiskAssessmentSchema = createInsertSchema(riskAssessmentsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRiskAssessment = z.infer<typeof insertRiskAssessmentSchema>;
export type RiskAssessment = typeof riskAssessmentsTable.$inferSelect;
