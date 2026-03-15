export const RULE_VERSION = 1;

export type RiskBand =
  | "VERY_LOW"
  | "LOW"
  | "MEDIUM_LOW"
  | "MEDIUM"
  | "MEDIUM_HIGH"
  | "HIGH"
  | "VERY_HIGH";

export interface ScoringInput {
  financialSituation: {
    netWorthBand: string | null;
    annualIncomeBand: string | null;
    liquidAssetsBand: string | null;
  };
  investmentObjectives: {
    timeHorizon: string | null;
    primaryGoal: string | null;
    riskToleranceSelfAssessment: string | null;
  };
  investmentExperience: {
    yearsInvesting: string | null;
    experienceEquities: string | null;
    experienceBonds: string | null;
    experienceFunds: string | null;
    experienceDerivatives: string | null;
    totalPortfolioSize: string | null;
  };
}

export interface DimensionScore {
  value: number;
  weight: number;
  weightedValue: number;
}

export interface ScoringResult {
  rawScore: number;
  assignedRiskBand: RiskBand;
  breakdown: Record<string, DimensionScore>;
}

const NET_WORTH_SCORES: Record<string, number> = {
  UNDER_100K: 1,
  "100K_250K": 2,
  "250K_500K": 3,
  "500K_1M": 4,
  "1M_2M": 5,
  OVER_2M: 6,
};

const ANNUAL_INCOME_SCORES: Record<string, number> = {
  UNDER_30K: 1,
  "30K_60K": 2,
  "60K_100K": 3,
  "100K_200K": 4,
  OVER_200K: 5,
};

const LIQUID_ASSETS_SCORES: Record<string, number> = {
  UNDER_50K: 1,
  "50K_100K": 2,
  "100K_250K": 3,
  "250K_500K": 4,
  OVER_500K: 5,
};

const TIME_HORIZON_SCORES: Record<string, number> = {
  UNDER_3_YEARS: 1,
  "3_TO_5_YEARS": 3,
  "5_TO_10_YEARS": 5,
  OVER_10_YEARS: 7,
};

const RISK_TOLERANCE_SCORES: Record<string, number> = {
  very_conservative: 1,
  conservative: 2,
  moderate: 4,
  aggressive: 5,
  very_aggressive: 7,
};

const EXPERIENCE_LEVEL_SCORES: Record<string, number> = {
  NONE: 0,
  LIMITED: 1,
  MODERATE: 3,
  SUBSTANTIAL: 5,
  EXTENSIVE: 7,
};

const YEARS_INVESTING_SCORES: Record<string, number> = {
  NONE: 0,
  UNDER_2: 1,
  "2_TO_5": 3,
  "5_TO_10": 5,
  OVER_10: 7,
};

const PORTFOLIO_SIZE_SCORES: Record<string, number> = {
  UNDER_50K: 1,
  "50K_250K": 2,
  "250K_500K": 3,
  "500K_1M": 4,
  OVER_1M: 5,
  PREFER_NOT_TO_SAY: 3,
};

const DIMENSION_WEIGHTS = {
  netWorth: 0.10,
  annualIncome: 0.05,
  liquidAssets: 0.10,
  timeHorizon: 0.20,
  riskTolerance: 0.15,
  investmentExperience: 0.25,
  portfolioSize: 0.05,
  yearsInvesting: 0.10,
} as const;

const BAND_THRESHOLDS: [number, RiskBand][] = [
  [1.5, "VERY_LOW"],
  [2.5, "LOW"],
  [3.5, "MEDIUM_LOW"],
  [4.5, "MEDIUM"],
  [5.5, "MEDIUM_HIGH"],
  [6.5, "HIGH"],
  [Infinity, "VERY_HIGH"],
];

function lookup(map: Record<string, number>, key: string | null, fallback: number): number {
  if (!key) return fallback;
  return map[key] ?? fallback;
}

function makeDimension(value: number, weight: number): DimensionScore {
  return { value, weight, weightedValue: Math.round(value * weight * 100) / 100 };
}

function averageExperienceScore(exp: ScoringInput["investmentExperience"]): number {
  const scores = [
    lookup(EXPERIENCE_LEVEL_SCORES, exp.experienceEquities, 0),
    lookup(EXPERIENCE_LEVEL_SCORES, exp.experienceBonds, 0),
    lookup(EXPERIENCE_LEVEL_SCORES, exp.experienceFunds, 0),
    lookup(EXPERIENCE_LEVEL_SCORES, exp.experienceDerivatives, 0),
  ];
  const sum = scores.reduce((a, b) => a + b, 0);
  return Math.round((sum / scores.length) * 100) / 100;
}

function assignBand(score: number): RiskBand {
  for (const [threshold, band] of BAND_THRESHOLDS) {
    if (score < threshold) return band;
  }
  return "VERY_HIGH";
}

export function computeRiskScore(input: ScoringInput): ScoringResult {
  const breakdown: Record<string, DimensionScore> = {};

  breakdown.netWorth = makeDimension(
    lookup(NET_WORTH_SCORES, input.financialSituation.netWorthBand, 3),
    DIMENSION_WEIGHTS.netWorth
  );

  breakdown.annualIncome = makeDimension(
    lookup(ANNUAL_INCOME_SCORES, input.financialSituation.annualIncomeBand, 3),
    DIMENSION_WEIGHTS.annualIncome
  );

  breakdown.liquidAssets = makeDimension(
    lookup(LIQUID_ASSETS_SCORES, input.financialSituation.liquidAssetsBand, 3),
    DIMENSION_WEIGHTS.liquidAssets
  );

  breakdown.timeHorizon = makeDimension(
    lookup(TIME_HORIZON_SCORES, input.investmentObjectives.timeHorizon, 3),
    DIMENSION_WEIGHTS.timeHorizon
  );

  const riskToleranceKey = input.investmentObjectives.riskToleranceSelfAssessment?.toLowerCase() ?? null;
  breakdown.riskTolerance = makeDimension(
    lookup(RISK_TOLERANCE_SCORES, riskToleranceKey, 4),
    DIMENSION_WEIGHTS.riskTolerance
  );

  breakdown.investmentExperience = makeDimension(
    averageExperienceScore(input.investmentExperience),
    DIMENSION_WEIGHTS.investmentExperience
  );

  breakdown.portfolioSize = makeDimension(
    lookup(PORTFOLIO_SIZE_SCORES, input.investmentExperience.totalPortfolioSize, 3),
    DIMENSION_WEIGHTS.portfolioSize
  );

  breakdown.yearsInvesting = makeDimension(
    lookup(YEARS_INVESTING_SCORES, input.investmentExperience.yearsInvesting, 0),
    DIMENSION_WEIGHTS.yearsInvesting
  );

  const totalWeightedScore = Object.values(breakdown).reduce((sum, d) => sum + d.weightedValue, 0);
  const rawScore = Math.round(totalWeightedScore * 100) / 100;

  return {
    rawScore,
    assignedRiskBand: assignBand(rawScore),
    breakdown,
  };
}
