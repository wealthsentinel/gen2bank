import { Router } from "express";
import { db } from "@workspace/db";
import { onboardingProfilesTable } from "@workspace/db/schema";
import { requireAuth, requireRole } from "../middlewares/auth.middleware";
import { writeAuditLog } from "../lib/audit";
import { desc } from "drizzle-orm";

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
    userEmail: (p as any).user?.email ?? null,
    userFirstName: (p as any).user?.profile?.firstName ?? null,
    userLastName: (p as any).user?.profile?.lastName ?? null,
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

export default router;
