import { Router } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@workspace/db";
import {
  onboardingProfilesTable,
  financialSituationsTable,
  investmentObjectivesTable,
  investmentExperiencesTable,
  sourceOfWealthTable,
  declarationConsentsTable,
} from "@workspace/db/schema";
import { requireAuth } from "../middlewares/auth.middleware";
import { writeAuditLog } from "../lib/audit";

const router = Router();

// ─── Helpers ────────────────────────────────────────────────────────────────

async function getOrCreateProfile(userId: string) {
  const existing = await db.query.onboardingProfilesTable.findFirst({
    where: eq(onboardingProfilesTable.userId, userId),
    with: {
      financialSituation: true,
      investmentObjectives: true,
      investmentExperience: true,
      sourceOfWealth: true,
      declarationConsent: true,
    },
  });

  if (existing) return existing;

  const [created] = await db
    .insert(onboardingProfilesTable)
    .values({ userId, status: "DRAFT", currentStep: 1 })
    .returning();

  return {
    ...created,
    financialSituation: null,
    investmentObjectives: null,
    investmentExperience: null,
    sourceOfWealth: null,
    declarationConsent: null,
  };
}

function buildProfileResponse(profile: any) {
  return {
    id: profile.id,
    userId: profile.userId,
    status: profile.status,
    currentStep: profile.currentStep,
    legalFirstName: profile.legalFirstName,
    legalLastName: profile.legalLastName,
    dateOfBirth: profile.dateOfBirth,
    nationality: profile.nationality,
    residenceCountry: profile.residenceCountry,
    taxResidencyCountry: profile.taxResidencyCountry,
    taxIdentificationNumber: profile.taxIdentificationNumber,
    isUsPerson: profile.isUsPerson,
    financialSituation: profile.financialSituation ?? null,
    investmentObjectives: profile.investmentObjectives ?? null,
    investmentExperience: profile.investmentExperience ?? null,
    sourceOfWealth: profile.sourceOfWealth ?? null,
    declarationConsent: profile.declarationConsent ?? null,
    submittedAt: profile.submittedAt,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

// ─── GET /onboarding/me ──────────────────────────────────────────────────────

router.get("/me", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const profile = await getOrCreateProfile(userId);
  res.json(buildProfileResponse(profile));
});

// ─── PUT /onboarding/personal ────────────────────────────────────────────────

const personalSchema = z.object({
  legalFirstName: z.string().min(1, "First name is required").max(100),
  legalLastName: z.string().min(1, "Last name is required").max(100),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  nationality: z.string().min(1, "Nationality is required").max(100),
  residenceCountry: z.string().min(1, "Country of residence is required").max(100),
});

router.put("/personal", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = personalSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 3);
  await db
    .update(onboardingProfilesTable)
    .set({
      ...parsed.data,
      currentStep: nextStep,
      updatedAt: new Date(),
    })
    .where(eq(onboardingProfilesTable.id, profile.id));

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "personal_information" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Personal information saved." });
});

// ─── PUT /onboarding/tax ─────────────────────────────────────────────────────

const taxSchema = z.object({
  taxResidencyCountry: z.string().min(1, "Tax residency country is required").max(100),
  taxIdentificationNumber: z.string().optional(),
  isUsPerson: z.boolean(),
});

router.put("/tax", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = taxSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 4);
  await db
    .update(onboardingProfilesTable)
    .set({
      taxResidencyCountry: parsed.data.taxResidencyCountry,
      taxIdentificationNumber: parsed.data.taxIdentificationNumber ?? null,
      isUsPerson: parsed.data.isUsPerson,
      currentStep: nextStep,
      updatedAt: new Date(),
    })
    .where(eq(onboardingProfilesTable.id, profile.id));

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "tax_residency" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Tax information saved." });
});

// ─── PUT /onboarding/financial ───────────────────────────────────────────────

const financialSchema = z.object({
  netWorthBand: z.enum([
    "UNDER_100K",
    "100K_250K",
    "250K_500K",
    "500K_1M",
    "1M_2M",
    "OVER_2M",
  ]),
  annualIncomeBand: z.enum([
    "UNDER_30K",
    "30K_60K",
    "60K_100K",
    "100K_200K",
    "OVER_200K",
  ]),
  liquidAssetsBand: z.enum([
    "UNDER_50K",
    "50K_100K",
    "100K_250K",
    "250K_500K",
    "OVER_500K",
  ]),
});

router.put("/financial", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = financialSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 5);
  await db
    .update(onboardingProfilesTable)
    .set({ currentStep: nextStep, updatedAt: new Date() })
    .where(eq(onboardingProfilesTable.id, profile.id));

  await db
    .insert(financialSituationsTable)
    .values({ onboardingProfileId: profile.id, ...parsed.data })
    .onConflictDoUpdate({
      target: financialSituationsTable.onboardingProfileId,
      set: { ...parsed.data, updatedAt: new Date() },
    });

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "financial_situation" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Financial situation saved." });
});

// ─── PUT /onboarding/objectives ──────────────────────────────────────────────

const objectivesSchema = z.object({
  timeHorizon: z.enum([
    "UNDER_3_YEARS",
    "3_TO_5_YEARS",
    "5_TO_10_YEARS",
    "OVER_10_YEARS",
  ]),
  primaryGoal: z.string().min(1, "Primary goal is required").max(100),
  purposeOfInvesting: z.string().min(1, "Purpose of investing is required").max(100),
  riskToleranceSelfAssessment: z.string().max(2000).optional(),
});

router.put("/objectives", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = objectivesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 6);
  await db
    .update(onboardingProfilesTable)
    .set({ currentStep: nextStep, updatedAt: new Date() })
    .where(eq(onboardingProfilesTable.id, profile.id));

  await db
    .insert(investmentObjectivesTable)
    .values({ onboardingProfileId: profile.id, ...parsed.data })
    .onConflictDoUpdate({
      target: investmentObjectivesTable.onboardingProfileId,
      set: {
        timeHorizon: parsed.data.timeHorizon,
        primaryGoal: parsed.data.primaryGoal,
        purposeOfInvesting: parsed.data.purposeOfInvesting,
        riskToleranceSelfAssessment: parsed.data.riskToleranceSelfAssessment ?? null,
        updatedAt: new Date(),
      },
    });

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "investment_objectives" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Investment objectives saved." });
});

// ─── PUT /onboarding/experience ──────────────────────────────────────────────

const experienceSchema = z.object({
  yearsInvesting: z.enum(["NONE", "UNDER_2", "2_TO_5", "5_TO_10", "OVER_10"]),
  experienceEquities: z.enum(["NONE", "LIMITED", "MODERATE", "SUBSTANTIAL", "EXTENSIVE"]),
  experienceBonds: z.enum(["NONE", "LIMITED", "MODERATE", "SUBSTANTIAL", "EXTENSIVE"]),
  experienceFunds: z.enum(["NONE", "LIMITED", "MODERATE", "SUBSTANTIAL", "EXTENSIVE"]),
  experienceDerivatives: z.enum(["NONE", "LIMITED", "MODERATE", "SUBSTANTIAL", "EXTENSIVE"]),
  totalPortfolioSize: z
    .enum([
      "UNDER_50K",
      "50K_250K",
      "250K_500K",
      "500K_1M",
      "OVER_1M",
      "PREFER_NOT_TO_SAY",
    ])
    .optional(),
});

router.put("/experience", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = experienceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 7);
  await db
    .update(onboardingProfilesTable)
    .set({ currentStep: nextStep, updatedAt: new Date() })
    .where(eq(onboardingProfilesTable.id, profile.id));

  await db
    .insert(investmentExperiencesTable)
    .values({ onboardingProfileId: profile.id, ...parsed.data })
    .onConflictDoUpdate({
      target: investmentExperiencesTable.onboardingProfileId,
      set: { ...parsed.data, updatedAt: new Date() },
    });

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "investment_experience" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Investment experience saved." });
});

// ─── PUT /onboarding/source-of-wealth ───────────────────────────────────────

const sourceOfWealthSchema = z
  .object({
    sourceEmployment: z.boolean(),
    sourceBusinessOwnership: z.boolean(),
    sourceInheritance: z.boolean(),
    sourceInvestments: z.boolean(),
    sourceOther: z.boolean(),
    sourceOtherDescription: z.string().max(100).optional(),
    wealthNarrative: z.string().max(2000).optional(),
  })
  .refine(
    (d) =>
      d.sourceEmployment ||
      d.sourceBusinessOwnership ||
      d.sourceInheritance ||
      d.sourceInvestments ||
      d.sourceOther,
    { message: "Please select at least one source of wealth." }
  );

router.put("/source-of-wealth", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = sourceOfWealthSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 8);
  await db
    .update(onboardingProfilesTable)
    .set({ currentStep: nextStep, updatedAt: new Date() })
    .where(eq(onboardingProfilesTable.id, profile.id));

  await db
    .insert(sourceOfWealthTable)
    .values({ onboardingProfileId: profile.id, ...parsed.data })
    .onConflictDoUpdate({
      target: sourceOfWealthTable.onboardingProfileId,
      set: { ...parsed.data, updatedAt: new Date() },
    });

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "source_of_wealth" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Source of wealth saved." });
});

// ─── PUT /onboarding/declarations ───────────────────────────────────────────

const declarationsSchema = z.object({
  confirmedAccuracy: z.literal(true, {
    errorMap: () => ({ message: "You must confirm the accuracy of your information." }),
  }),
  acknowledgedRisk: z.literal(true, {
    errorMap: () => ({ message: "You must acknowledge the risk disclosure." }),
  }),
  consentedToTerms: z.literal(true, {
    errorMap: () => ({ message: "You must consent to the platform terms." }),
  }),
  consentedToDataProcessing: z.literal(true, {
    errorMap: () => ({ message: "You must consent to data processing." }),
  }),
});

router.put("/declarations", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const parsed = declarationsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await getOrCreateProfile(userId);
  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const nextStep = Math.max(profile.currentStep, 9);
  await db
    .update(onboardingProfilesTable)
    .set({ currentStep: nextStep, updatedAt: new Date() })
    .where(eq(onboardingProfilesTable.id, profile.id));

  const now = new Date();
  await db
    .insert(declarationConsentsTable)
    .values({
      onboardingProfileId: profile.id,
      ...parsed.data,
      confirmedAt: now,
    })
    .onConflictDoUpdate({
      target: declarationConsentsTable.onboardingProfileId,
      set: { ...parsed.data, confirmedAt: now, updatedAt: now },
    });

  writeAuditLog("ONBOARDING_STEP_COMPLETED", {
    actorUserId: userId,
    metadata: { stepName: "declarations_consent" },
    req,
  });

  res.json({ status: "DRAFT", currentStep: nextStep, message: "Declarations saved." });
});

// ─── POST /onboarding/submit ─────────────────────────────────────────────────

router.post("/submit", requireAuth, async (req, res) => {
  const userId = req.sessionUser!.id;
  const profile = await getOrCreateProfile(userId);

  if (profile.status === "SUBMITTED") {
    res.status(400).json({ error: "Onboarding has already been submitted." });
    return;
  }

  const missing: string[] = [];
  if (!profile.legalFirstName) missing.push("Personal information");
  if (!profile.taxResidencyCountry) missing.push("Tax and residency");
  if (!profile.financialSituation) missing.push("Financial situation");
  if (!profile.investmentObjectives) missing.push("Investment objectives");
  if (!profile.investmentExperience) missing.push("Investment experience");
  if (!profile.sourceOfWealth) missing.push("Source of wealth");
  if (!profile.declarationConsent) missing.push("Declarations and consent");

  if (missing.length > 0) {
    res.status(400).json({
      error: "Onboarding is incomplete.",
      details: { missingSections: missing },
    });
    return;
  }

  const now = new Date();
  await db
    .update(onboardingProfilesTable)
    .set({ status: "SUBMITTED", submittedAt: now, updatedAt: now })
    .where(eq(onboardingProfilesTable.id, profile.id));

  writeAuditLog("ONBOARDING_SUBMITTED", {
    actorUserId: userId,
    resourceType: "onboarding_profile",
    resourceId: profile.id,
    req,
  });

  res.json({
    status: "SUBMITTED",
    currentStep: 9,
    message: "Onboarding submitted successfully. Your profile is under review.",
  });
});

export default router;
