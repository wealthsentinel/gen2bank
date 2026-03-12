import { pgTable, uuid, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { riskBandEnum } from "./enums";
import { usersTable } from "./users";
import { accountsTable } from "./accounts";

export const portfoliosTable = pgTable("portfolios", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "restrict" }),
  accountId: uuid("account_id")
    .references(() => accountsTable.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  description: text("description"),
  targetRiskBand: riskBandEnum("target_risk_band").notNull().default("MEDIUM"),
  benchmarkName: text("benchmark_name"),
  targetAllocationJson: text("target_allocation_json"),
  currentValueGbp: numeric("current_value_gbp", { precision: 18, scale: 2 }).default("0"),
  inceptionDate: timestamp("inception_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPortfolioSchema = createInsertSchema(portfoliosTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type Portfolio = typeof portfoliosTable.$inferSelect;
