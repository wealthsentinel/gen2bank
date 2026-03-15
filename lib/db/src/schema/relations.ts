import { relations } from "drizzle-orm";
import { usersTable } from "./users";
import { sessionsTable } from "./sessions";
import { profilesTable } from "./profiles";
import {
  onboardingProfilesTable,
  financialSituationsTable,
  investmentObjectivesTable,
  investmentExperiencesTable,
  sourceOfWealthTable,
  declarationConsentsTable,
} from "./onboarding";
import { riskAssessmentsTable } from "./riskAssessments";

export const usersRelations = relations(usersTable, ({ one, many }) => ({
  profile: one(profilesTable, {
    fields: [usersTable.id],
    references: [profilesTable.userId],
  }),
  sessions: many(sessionsTable),
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [usersTable.id],
    references: [onboardingProfilesTable.userId],
  }),
  riskAssessments: many(riskAssessmentsTable),
}));

export const sessionsRelations = relations(sessionsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [sessionsTable.userId],
    references: [usersTable.id],
  }),
}));

export const profilesRelations = relations(profilesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [profilesTable.userId],
    references: [usersTable.id],
  }),
}));

export const onboardingProfilesRelations = relations(onboardingProfilesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [onboardingProfilesTable.userId],
    references: [usersTable.id],
  }),
  financialSituation: one(financialSituationsTable, {
    fields: [onboardingProfilesTable.id],
    references: [financialSituationsTable.onboardingProfileId],
  }),
  investmentObjectives: one(investmentObjectivesTable, {
    fields: [onboardingProfilesTable.id],
    references: [investmentObjectivesTable.onboardingProfileId],
  }),
  investmentExperience: one(investmentExperiencesTable, {
    fields: [onboardingProfilesTable.id],
    references: [investmentExperiencesTable.onboardingProfileId],
  }),
  sourceOfWealth: one(sourceOfWealthTable, {
    fields: [onboardingProfilesTable.id],
    references: [sourceOfWealthTable.onboardingProfileId],
  }),
  declarationConsent: one(declarationConsentsTable, {
    fields: [onboardingProfilesTable.id],
    references: [declarationConsentsTable.onboardingProfileId],
  }),
}));

export const financialSituationsRelations = relations(financialSituationsTable, ({ one }) => ({
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [financialSituationsTable.onboardingProfileId],
    references: [onboardingProfilesTable.id],
  }),
}));

export const investmentObjectivesRelations = relations(investmentObjectivesTable, ({ one }) => ({
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [investmentObjectivesTable.onboardingProfileId],
    references: [onboardingProfilesTable.id],
  }),
}));

export const investmentExperiencesRelations = relations(investmentExperiencesTable, ({ one }) => ({
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [investmentExperiencesTable.onboardingProfileId],
    references: [onboardingProfilesTable.id],
  }),
}));

export const sourceOfWealthRelations = relations(sourceOfWealthTable, ({ one }) => ({
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [sourceOfWealthTable.onboardingProfileId],
    references: [onboardingProfilesTable.id],
  }),
}));

export const declarationConsentsRelations = relations(declarationConsentsTable, ({ one }) => ({
  onboardingProfile: one(onboardingProfilesTable, {
    fields: [declarationConsentsTable.onboardingProfileId],
    references: [onboardingProfilesTable.id],
  }),
}));

export const riskAssessmentsRelations = relations(riskAssessmentsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [riskAssessmentsTable.userId],
    references: [usersTable.id],
  }),
}));
