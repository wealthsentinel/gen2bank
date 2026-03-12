import { pgTable, uuid, text, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { accountTypeEnum } from "./enums";
import { usersTable } from "./users";
import { organisationsTable } from "./organisations";

export const accountsTable = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "restrict" }),
  organisationId: uuid("organisation_id")
    .references(() => organisationsTable.id, { onDelete: "set null" }),
  accountType: accountTypeEnum("account_type").notNull(),
  accountNumber: text("account_number").notNull().unique(),
  displayName: text("display_name"),
  currency: text("currency").notNull().default("GBP"),
  currentValue: numeric("current_value", { precision: 18, scale: 2 }).default("0"),
  isActive: boolean("is_active").notNull().default(true),
  openedAt: timestamp("opened_at", { withTimezone: true }).notNull().defaultNow(),
  closedAt: timestamp("closed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAccountSchema = createInsertSchema(accountsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Account = typeof accountsTable.$inferSelect;
