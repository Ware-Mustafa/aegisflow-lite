import { describe, expect, it } from "vitest";

import { buildAiRiskPrompt } from "@/lib/ai/prompt";
import {
  aiRiskAnalysisSchema,
  aiRiskSnapshotSchema,
  type AiRiskSnapshot,
} from "@/lib/ai/schema";

const SNAPSHOT: AiRiskSnapshot = {
  current: {
    collateralUsd: 30000,
    debtUsd: 22000,
    healthFactor: 1.125,
    liquidationPrice: 2666.67,
    ltv: 0.7333,
    priceBuffer: 0.1111,
    riskLevel: "high",
  },
  scenario: {
    collateralUsd: 24000,
    debtUsd: 22000,
    healthFactor: 0.9,
    liquidationPrice: 2666.67,
    ltv: 0.9167,
    priceBuffer: 0,
    riskLevel: "critical",
    dropPercent: 20,
    ethPriceUsd: 2400,
  },
  optimizer: {
    targetHealthFactor: 1.5,
    selectedStrategy: "debt-repayment",
    selectedLabel: "Borç Geri Ödeme",
    totalCostUsd: 5550,
    withinBudget: true,
    targetReached: true,
    rationale: "Borç geri ödeme seçildi.",
    alternatives: [
      {
        strategy: "debt-repayment",
        label: "Borç Geri Ödeme",
        feasible: true,
        totalCostUsd: 5550,
        newHealthFactor: 1.5,
        targetReached: true,
        withinBudget: true,
        rationale: "En düşük maliyetli uygun strateji.",
      },
    ],
  },
};

describe("aiRiskSnapshotSchema", () => {
  it("accepts a complete engine snapshot", () => {
    expect(aiRiskSnapshotSchema.safeParse(SNAPSHOT).success).toBe(true);
  });

  it("rejects invalid payloads", () => {
    expect(aiRiskSnapshotSchema.safeParse({ current: {} }).success).toBe(false);
    expect(
      aiRiskSnapshotSchema.safeParse({
        ...SNAPSHOT,
        scenario: { ...SNAPSHOT.scenario, dropPercent: 90 },
      }).success,
    ).toBe(false);
  });
});

describe("buildAiRiskPrompt", () => {
  it("includes the engine numbers and the no-invention rule", () => {
    const prompt = buildAiRiskPrompt(SNAPSHOT);

    expect(prompt).toContain("UYDURMA");
    expect(prompt).toContain("HF=1.125");
    expect(prompt).toContain("HF=0.9");
    expect(prompt).toContain("düşüş %20");
    expect(prompt).toContain("Borç Geri Ödeme (debt-repayment)");
    expect(prompt).toContain("strategyVerdicts");
  });
});

describe("aiRiskAnalysisSchema", () => {
  it("trims strings, drops empties and caps list lengths", () => {
    const parsed = aiRiskAnalysisSchema.parse({
      headline: "  Risk yüksek  ",
      summary: "Özet.",
      riskDrivers: [" a ", "", "b"],
      strategyVerdicts: [
        {
          strategy: "debt-repayment",
          label: "Borç Geri Ödeme",
          verdict: "Önerilen",
          reason: "En ucuz uygun seçenek.",
        },
      ],
      recommendations: ["Bütçeyi koru."],
      watchouts: ["Fiyatı izle."],
    });

    expect(parsed.headline).toBe("Risk yüksek");
    expect(parsed.riskDrivers).toEqual(["a", "b"]);
    expect(parsed.strategyVerdicts).toHaveLength(1);
  });

  it("rejects empty analysis objects", () => {
    expect(aiRiskAnalysisSchema.safeParse({ headline: "x" }).success).toBe(false);
  });
});
