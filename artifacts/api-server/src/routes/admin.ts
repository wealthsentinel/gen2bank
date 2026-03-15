import { Router } from "express";
import { db } from "@workspace/db";
import { onboardingProfilesTable, riskAssessmentsTable } from "@workspace/db/schema";
import { requireAuth, requireRole } from "../middlewares/auth.middleware";
import { writeAuditLog } from "../lib/audit";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// ─── GET /admin/onboarding ───────────────────────────────────────────────────

router.get("/onboarding", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const profiles = await db.query.onboardingProfilesTable.findMany({
    orderBy: [desc(onboardingProfilesTable.createdAt)],
    with: {
      user: {
        with: {
          profile: true,
        },
      },
      financialSituation: true,
      investmentObjectives: true,
      investmentExperience: true,
      sourceOfWealth: true,
      declarationConsent: true,
    },
  });

  const response = profiles.map((p) => ({
    id: p.id,
    userId: p.userId,
    status: p.status,
    currentStep: p.currentStep,
    legalFirstName: p.legalFirstName,
    legalLastName: p.legalLastName,
    dateOfBirth: p.dateOfBirth,
    nationality: p.nationality,
    residenceCountry: p.residenceCountry,
    submittedAt: p.submittedAt,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    userEmail: p.user?.email ?? null,
    userFirstName: p.user?.profile?.firstName ?? null,
    userLastName: p.user?.profile?.lastName ?? null,
    financialSituation: p.financialSituation ?? null,
    investmentObjectives: p.investmentObjectives ?? null,
    investmentExperience: p.investmentExperience ?? null,
    sourceOfWealth: p.sourceOfWealth ?? null,
    declarationConsent: p.declarationConsent ?? null,
  }));

  writeAuditLog("ADMIN_ACTION", {
    actorUserId: req.sessionUser!.id,
    req,
    metadata: { route: "GET /admin/onboarding", recordCount: response.length },
  });

  res.json({ profiles: response });
});

// ─── GET /admin/onboarding/:id ──────────────────────────────────────────────

router.get("/onboarding/:id", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const profileId = String(req.params.id);

  const profile = await db.query.onboardingProfilesTable.findFirst({
    where: eq(onboardingProfilesTable.id, profileId),
    with: {
      user: {
        with: {
          profile: true,
        },
      },
      financialSituation: true,
      investmentObjectives: true,
      investmentExperience: true,
      sourceOfWealth: true,
      declarationConsent: true,
    },
  });

  if (!profile) {
    res.status(404).json({ error: "Onboarding profile not found." });
    return;
  }

  const assessment = await db.query.riskAssessmentsTable.findFirst({
    where: (t, { and }) => and(eq(t.userId, profile.userId), eq(t.isCurrentVersion, true)),
    orderBy: [desc(riskAssessmentsTable.createdAt)],
  });

  res.json({
    profile: {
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
      submittedAt: profile.submittedAt,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
      userEmail: profile.user?.email ?? null,
      userFirstName: profile.user?.profile?.firstName ?? null,
      userLastName: profile.user?.profile?.lastName ?? null,
      financialSituation: profile.financialSituation ?? null,
      investmentObjectives: profile.investmentObjectives ?? null,
      investmentExperience: profile.investmentExperience ?? null,
      sourceOfWealth: profile.sourceOfWealth ?? null,
      declarationConsent: profile.declarationConsent ?? null,
    },
    assessment: assessment
      ? {
          id: assessment.id,
          version: assessment.version,
          rawScore: assessment.rawScore,
          assignedRiskBand: assessment.assignedRiskBand,
          adviserOverrideRiskBand: assessment.adviserOverrideRiskBand,
          adviserOverrideReason: assessment.adviserOverrideReason,
          breakdown: assessment.responsesJson,
          isCurrentVersion: assessment.isCurrentVersion,
          completedAt: assessment.completedAt,
          createdAt: assessment.createdAt,
        }
      : null,
  });
});

// ─── GET /admin/onboarding/:id/assessment ───────────────────────────────────

router.get("/onboarding/:id/assessment", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const profileId = String(req.params.id);

  const profile = await db.query.onboardingProfilesTable.findFirst({
    where: eq(onboardingProfilesTable.id, profileId),
    columns: { userId: true },
  });

  if (!profile) {
    res.status(404).json({ error: "Onboarding profile not found." });
    return;
  }

  const assessment = await db.query.riskAssessmentsTable.findFirst({
    where: (t, { and }) => and(eq(t.userId, profile.userId), eq(t.isCurrentVersion, true)),
    orderBy: [desc(riskAssessmentsTable.createdAt)],
  });

  if (!assessment) {
    res.json({ assessment: null });
    return;
  }

  res.json({
    assessment: {
      id: assessment.id,
      userId: assessment.userId,
      version: assessment.version,
      rawScore: assessment.rawScore,
      assignedRiskBand: assessment.assignedRiskBand,
      adviserOverrideRiskBand: assessment.adviserOverrideRiskBand,
      adviserOverrideReason: assessment.adviserOverrideReason,
      breakdown: assessment.responsesJson,
      isCurrentVersion: assessment.isCurrentVersion,
      completedAt: assessment.completedAt,
      createdAt: assessment.createdAt,
    },
  });
});

// ─── PATCH /admin/onboarding/:id/status ─────────────────────────────────────

const VALID_TRANSITIONS: Record<string, string[]> = {
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["APPROVED", "REJECTED"],
};

const statusUpdateSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "APPROVED", "REJECTED"]),
  reason: z.string().max(2000).optional(),
});

router.patch("/onboarding/:id/status", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const profileId = String(req.params.id);
  const parsed = statusUpdateSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed.", details: parsed.error.flatten() });
    return;
  }

  const profile = await db.query.onboardingProfilesTable.findFirst({
    where: eq(onboardingProfilesTable.id, profileId),
  });

  if (!profile) {
    res.status(404).json({ error: "Onboarding profile not found." });
    return;
  }

  const allowedTargets = VALID_TRANSITIONS[profile.status] ?? [];
  if (!allowedTargets.includes(parsed.data.status)) {
    res.status(400).json({
      error: `Cannot transition from ${profile.status} to ${parsed.data.status}.`,
    });
    return;
  }

  const now = new Date();
  await db
    .update(onboardingProfilesTable)
    .set({ status: parsed.data.status, updatedAt: now })
    .where(eq(onboardingProfilesTable.id, profileId));

  writeAuditLog("ADMIN_ACTION", {
    actorUserId: req.sessionUser!.id,
    subjectUserId: profile.userId,
    resourceType: "onboarding_profile",
    resourceId: profileId,
    metadata: {
      action: "status_update",
      oldStatus: profile.status,
      newStatus: parsed.data.status,
      reason: parsed.data.reason ?? null,
    },
    req,
  });

  res.json({
    status: parsed.data.status,
    message: `Application status updated to ${parsed.data.status}.`,
  });
});

export default router;
