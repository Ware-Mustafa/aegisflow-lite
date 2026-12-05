import { z } from "zod";

/**
 * Shared AI risk-analysis contracts.
 *
 * Numbers always come from the calculation engine (client snapshot built
 * with `getPortfolioMetrics` / `optimizeStrategy`). The AI only interprets
 * them; it never calculates financial values itself.
 */

const metricSchema = z.object({
  collateralUsd: z.number().finite(),
  debtUsd: z.number().finite(),
  healthFactor: z.number().finite().nullable(),
  liquidationPrice: z.number().finite().nullable(),
  ltv: z.number().finite(),
  priceBuffer: z.number().finite(),
  riskLevel: z.string().min(1).max(64),
});

const alternativeSchema = z.object({
  strategy: z.string().min(1).max(64),
  label: z.string().min(1).max(120),
  feasible: z.boolean(),
  totalCostUsd: z.number().finite(),
  newHealthFactor: z.number().finite().nullable(),
  targetReached: z.boolean(),
  withinBudget: z.boolean(),
  rationale: z.string().max(500),
});

export const aiRiskSnapshotSchema = z.object({
  current: metricSchema,
  scenario: metricSchema.extend({
    dropPercent: z.number().finite().min(0).max(60),
    ethPriceUsd: z.number().finite().nonnegative(),
  }),
  optimizer: z.object({
    targetHealthFactor: z.number().finite(),
    selectedStrategy: z.string().min(1).max(64),
    selectedLabel: z.string().max(120).nullable(),
    totalCostUsd: z.number().finite().nullable(),
    withinBudget: z.boolean(),
    targetReached: z.boolean(),
    rationale: z.string().max(1000),
    alternatives: z.array(alternativeSchema).max(3),
  }),
});

export type AiRiskSnapshot = z.infer<typeof aiRiskSnapshotSchema>;
export type AiRiskMetrics = z.infer<typeof metricSchema>;

const stringList = (max: number) =>
  z
    .array(z.string())
    .transform((items) =>
      items.map((item) => item.trim()).filter(Boolean).slice(0, max),
    );

export const aiRiskAnalysisSchema = z.object({
  headline: z.string().transform((value) => value.trim()).pipe(z.string().min(1)),
  summary: z.string().transform((value) => value.trim()).pipe(z.string().min(1)),
  riskDrivers: stringList(6),
  strategyVerdicts: z
    .array(
      z.object({
        strategy: z.string().trim().min(1),
        label: z.string().trim().min(1),
        verdict: z.string().trim().min(1),
        reason: z.string().trim().min(1),
      }),
    )
    .transform((items) => items.slice(0, 3)),
  recommendations: stringList(6),
  watchouts: stringList(6),
});

export type AiRiskAnalysis = z.infer<typeof aiRiskAnalysisSchema>;

export type AiInsightsResponse = {
  analysis: AiRiskAnalysis;
  model: string;
  generatedAt: string;
};
