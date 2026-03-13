import {
  pgTable,
  pgEnum,
  uuid,
  text,
  boolean,
  integer,
  date,
  timestamp,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

// ─── Enums ─────────────────────────────────────────────────────────────────

export const onboardingStatusEnum = pgEnum("onboarding_status", [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
]);

export const netWorthBandEnum = pgEnum("net_worth_band", [
  "UNDER_100K",
  "100K_250K",
  "250K_500K",
  "500K_1M",
  "1M_2M",
  "OVER_2M",
]);

export const annualIncomeBandEnum = pgEnum("annual_income_band", [
  "UNDER_30K",
  "30K_60K",
  "60K_100K",
  "100K_200K",
  "OVER_200K",
]);

export const liquidAssetsBandEnum = pgEnum("liquid_assets_band", [
  "UNDER_50K",
  "50K_100K",
  "100K_250K",
  "250K_500K",
  "OVER_500K",
]);

export const timeHorizonEnum = pgEnum("time_horizon", [
  "UNDER_3_YEARS",
  "3_TO_5_YEARS",
  "5_TO_10_YEARS",
  "OVER_10_YEARS",
]);

export const experienceLevelEnum = pgEnum("experience_level", [
  "NONE",
  "LIMITED",
  "MODERATE",
  "SUBSTANTIAL",
  "EXTENSIVE",
]);

export const yearsInvestingEnum = pgEnum("years_investing", [
  "NONE",
  "UNDER_2",
  "2_TO_5",
  "5_TO_10",
  "OVER_10",
]);

export const portfolioSizeBandEnum = pgEnum("portfolio_size_band", [
  "UNDER_50K",
  "50K_250K",
  "250K_500K",
  "500K_1M",
  "OVER_1M",
  "PREFER_NOT_TO_SAY",
]);

// ─── OnboardingProfile ─────────────────────────────────────────────────────

export const onboardingProfilesTable = pgTable("onboarding_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  status: onboardingStatusEnum("status").notNull().default("DRAFT"),
  currentStep: integer("current_step").notNull().default(1),

  // Step 2: Personal Information
  legalFirstName: text("legal_first_name"),
  legalLastName: text("legal_last_name"),
  dateOfBirth: date("date_of_birth"),
  nationality: text("nationality"),
  residenceCountry: text("residence_country"),

  // Step 3: Tax / Residency
  taxResidencyCountry: text("tax_residency_country"),
  taxIdentificationNumber: text("tax_identification_number"),
  isUsPerson: boolean("is_us_person"),

  submittedAt: timestamp("submitted_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── FinancialSituation ────────────────────────────────────────────────────

export const financialSituationsTable = pgTable("financial_situations", {
  id: uuid("id").primaryKey().defaultRandom(),
  onboardingProfileId: uuid("onboarding_profile_id")
    .notNull()
    .unique()
    .references(() => onboardingProfilesTable.id, { onDelete: "cascade" }),
  netWorthBand: netWorthBandEnum("net_worth_band"),
  annualIncomeBand: annualIncomeBandEnum("annual_income_band"),
  liquidAssetsBand: liquidAssetsBandEnum("liquid_assets_band"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── InvestmentObjectives ──────────────────────────────────────────────────

export const investmentObjectivesTable = pgTable("investment_objectives", {
  id: uuid("id").primaryKey().defaultRandom(),
  onboardingProfileId: uuid("onboarding_profile_id")
    .notNull()
    .unique()
    .references(() => onboardingProfilesTable.id, { onDelete: "cascade" }),
  timeHorizon: timeHorizonEnum("time_horizon"),
  primaryGoal: text("primary_goal"),
  purposeOfInvesting: text("purpose_of_investing"),
  riskToleranceSelfAssessment: text("risk_tolerance_self_assessment"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── InvestmentExperience ──────────────────────────────────────────────────

export const investmentExperiencesTable = pgTable("investment_experiences", {
  id: uuid("id").primaryKey().defaultRandom(),
  onboardingProfileId: uuid("onboarding_profile_id")
    .notNull()
    .unique()
    .references(() => onboardingProfilesTable.id, { onDelete: "cascade" }),
  yearsInvesting: yearsInvestingEnum("years_investing"),
  experienceEquities: experienceLevelEnum("experience_equities"),
  experienceBonds: experienceLevelEnum("experience_bonds"),
  experienceFunds: experienceLevelEnum("experience_funds"),
  experienceDerivatives: experienceLevelEnum("experience_derivatives"),
  totalPortfolioSize: portfolioSizeBandEnum("total_portfolio_size"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── SourceOfWealth ────────────────────────────────────────────────────────

export const sourceOfWealthTable = pgTable("source_of_wealth", {
  id: uuid("id").primaryKey().defaultRandom(),
  onboardingProfileId: uuid("onboarding_profile_id")
    .notNull()
    .unique()
    .references(() => onboardingProfilesTable.id, { onDelete: "cascade" }),
  sourceEmployment: boolean("source_employment").notNull().default(false),
  sourceBusinessOwnership: boolean("source_business_ownership").notNull().default(false),
  sourceInheritance: boolean("source_inheritance").notNull().default(false),
  sourceInvestments: boolean("source_investments").notNull().default(false),
  sourceOther: boolean("source_other").notNull().default(false),
  sourceOtherDescription: text("source_other_description"),
  wealthNarrative: text("wealth_narrative"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── DeclarationConsent ────────────────────────────────────────────────────

export const declarationConsentsTable = pgTable("declaration_consents", {
  id: uuid("id").primaryKey().defaultRandom(),
  onboardingProfileId: uuid("onboarding_profile_id")
    .notNull()
    .unique()
    .references(() => onboardingProfilesTable.id, { onDelete: "cascade" }),
  confirmedAccuracy: boolean("confirmed_accuracy").notNull().default(false),
  acknowledgedRisk: boolean("acknowledged_risk").notNull().default(false),
  consentedToTerms: boolean("consented_to_terms").notNull().default(false),
  consentedToDataProcessing: boolean("consented_to_data_processing").notNull().default(false),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ─── Insert schemas ────────────────────────────────────────────────────────

export const insertOnboardingProfileSchema = createInsertSchema(onboardingProfilesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertOnboardingProfile = z.infer<typeof insertOnboardingProfileSchema>;
export type OnboardingProfile = typeof onboardingProfilesTable.$inferSelect;
export type FinancialSituation = typeof financialSituationsTable.$inferSelect;
export type InvestmentObjective = typeof investmentObjectivesTable.$inferSelect;
export type InvestmentExperience = typeof investmentExperiencesTable.$inferSelect;
export type SourceOfWealth = typeof sourceOfWealthTable.$inferSelect;
export type DeclarationConsent = typeof declarationConsentsTable.$inferSelect;
