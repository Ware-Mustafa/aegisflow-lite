import { describe, expect, it } from "vitest";

import { EngineValidationError } from "@/lib/engine/errors";
import {
  optimizeStrategy,
  type OptimizerInput,
} from "@/lib/optimizer";

const baseInput: OptimizerInput = {
  collateralAmount: 10,
  ethPriceUsd: 3000,
  debtUsd: 22000,
  liquidationThreshold: 0.825,
  targetHealthFactor: 1.5,
  maxBudgetUsd: 6000,
  transactionCostUsd: 50,
};

function withInput(overrides: Partial<OptimizerInput>): OptimizerInput {
  return { ...baseInput, ...overrides };
}

describe("optimizeStrategy — temel strateji seçimi", () => {
  it("yalnızca borç geri ödeme bütçeye sığdığında onu seçer", () => {
    const result = optimizeStrategy(baseInput);

    expect(result.currentHealthFactor).toBeCloseTo(1.125, 10);
    expect(result.selectedStrategy).toBe("debt-repayment");
    expect(result.selected?.strategy).toBe("debt-repayment");
    expect(result.debtRepaymentUsd).toBeCloseTo(5500, 8);
    expect(result.additionalCollateralUsd).toBe(0);
    expect(result.newHealthFactor).toBeCloseTo(1.5, 10);
    expect(result.totalEstimatedCostUsd).toBeCloseTo(5550, 8);
    expect(result.withinBudget).toBe(true);
    expect(result.targetReached).toBe(true);
    expect(result.requiredDebtRepaymentUsd).toBeCloseTo(5500, 8);
    expect(result.requiredAdditionalCollateralUsd).toBeCloseTo(10000, 8);
    expect(result.requiredAdditionalCollateralAmount).toBeCloseTo(
      3.3333333333,
      8,
    );

    expect(
      result.alternatives.find(
        (item) => item.strategy === "collateral-addition",
      )?.withinBudget,
    ).toBe(false);
  });

  it("borç geri ödeme limiti 0 ise yalnızca teminat eklemeyi seçer", () => {
    const result = optimizeStrategy(
      withInput({ maxDebtRepaymentUsd: 0, maxBudgetUsd: 11000 }),
    );

    expect(result.selectedStrategy).toBe("collateral-addition");
    expect(result.selected?.strategy).toBe("collateral-addition");
    expect(result.debtRepaymentUsd).toBe(0);
    expect(result.additionalCollateralUsd).toBeCloseTo(10000, 8);
    expect(result.additionalCollateralAmount).toBeCloseTo(
      3.3333333333,
      8,
    );
    expect(result.newHealthFactor).toBeCloseTo(1.5, 10);
    expect(result.totalEstimatedCostUsd).toBeCloseTo(10050, 8);
    expect(result.withinBudget).toBe(true);
    expect(result.targetReached).toBe(true);
  });

  it("borç limiti hedefe yetmediğinde kombinasyonu seçer", () => {
    const result = optimizeStrategy(
      withInput({ maxDebtRepaymentUsd: 5000, maxBudgetUsd: 7000 }),
    );

    expect(result.selectedStrategy).toBe("combined");
    expect(result.selected?.strategy).toBe("combined");
    expect(result.debtRepaymentUsd).toBeCloseTo(5000, 8);
    expect(result.additionalCollateralUsd).toBeCloseTo(909.090909, 6);
    expect(result.additionalCollateralAmount).toBeCloseTo(
      0.303030303,
      8,
    );
    expect(result.newHealthFactor).toBeCloseTo(1.5, 10);
    expect(result.totalEstimatedCostUsd).toBeCloseTo(5959.090909, 6);
    expect(result.withinBudget).toBe(true);
    expect(result.targetReached).toBe(true);

    const debtAlternative = result.alternatives.find(
      (item) => item.strategy === "debt-repayment",
    );
    expect(debtAlternative?.targetReached).toBe(false);
    expect(debtAlternative?.totalCostUsd).toBeCloseTo(5050, 8);
  });

  it("hedef HF zaten karşılanıyorsa işlem önermez", () => {
    const result = optimizeStrategy(
      withInput({
        targetHealthFactor: 1.1,
        maxBudgetUsd: 100,
        transactionCostUsd: 50,
      }),
    );

    expect(result.selectedStrategy).toBe("none");
    expect(result.selected).toBeNull();
    expect(result.totalEstimatedCostUsd).toBe(0);
    expect(result.withinBudget).toBe(true);
    expect(result.targetReached).toBe(true);
    expect(result.newHealthFactor).toBeCloseTo(1.125, 10);
    expect(result.rationale).toContain("üzerinde");
    expect(result.alternatives.every((item) => item.feasible)).toBe(true);
    expect(result.alternatives.map((item) => item.strategy)).toEqual([
      "debt-repayment",
      "collateral-addition",
      "combined",
    ]);
  });

  it("borç sıfırsa işlem önermez ve HF'yi null döndürür", () => {
    const result = optimizeStrategy(
      withInput({ debtUsd: 0, targetHealthFactor: 1.5 }),
    );

    expect(result.currentHealthFactor).toBeNull();
    expect(result.newHealthFactor).toBeNull();
    expect(result.selectedStrategy).toBe("none");
    expect(result.selected).toBeNull();
    expect(result.totalEstimatedCostUsd).toBe(0);
    expect(result.withinBudget).toBe(true);
    expect(result.targetReached).toBe(true);
    expect(result.requiredDebtRepaymentUsd).toBe(0);
    expect(result.requiredAdditionalCollateralUsd).toBe(0);
    expect(result.rationale).toContain("Borç bulunmuyor");
  });
});

describe("optimizeStrategy — bütçe ve maliyet", () => {
  it("hiçbir strateji bütçeye sığmıyorsa başarısız sonuç döndürür", () => {
    const result = optimizeStrategy(withInput({ maxBudgetUsd: 1000 }));

    expect(result.selectedStrategy).toBe("none");
    expect(result.selected).toBeNull();
    expect(result.totalEstimatedCostUsd).toBeNull();
    expect(result.withinBudget).toBe(false);
    expect(result.targetReached).toBe(false);
    expect(result.alternatives.some((item) => item.feasible)).toBe(false);
    expect(result.rationale).toContain("bütçeye sığmıyor");
  });

  it("işlem maliyetini toplam maliyete ve bütçe kontrolüne dahil eder", () => {
    const exactBudget = optimizeStrategy(
      withInput({ maxBudgetUsd: 5550, transactionCostUsd: 50 }),
    );
    expect(exactBudget.selectedStrategy).toBe("debt-repayment");
    expect(exactBudget.totalEstimatedCostUsd).toBeCloseTo(5550, 8);
    expect(exactBudget.withinBudget).toBe(true);

    const overBudget = optimizeStrategy(
      withInput({ maxBudgetUsd: 5550, transactionCostUsd: 50.01 }),
    );
    expect(overBudget.selected).toBeNull();
    expect(overBudget.withinBudget).toBe(false);
    expect(overBudget.totalEstimatedCostUsd).toBeNull();
  });

  it("sıfır bütçede hedef zaten karşılanıyorsa işlem maliyeti uygulamaz", () => {
    const result = optimizeStrategy(
      withInput({
        targetHealthFactor: 1.1,
        maxBudgetUsd: 0,
        transactionCostUsd: 50,
      }),
    );

    expect(result.withinBudget).toBe(true);
    expect(result.totalEstimatedCostUsd).toBe(0);
    expect(result.targetReached).toBe(true);
  });

  it("sıfır bütçede aksiyon gerekiyorsa başarısız sonuç döndürür", () => {
    const result = optimizeStrategy(
      withInput({ maxBudgetUsd: 0, transactionCostUsd: 0 }),
    );

    expect(result.selected).toBeNull();
    expect(result.totalEstimatedCostUsd).toBeNull();
    expect(result.withinBudget).toBe(false);
    expect(result.targetReached).toBe(false);
  });

  it("kombinasyon bütçeyi aşıyorsa başarılı göstermez", () => {
    const result = optimizeStrategy(
      withInput({ maxDebtRepaymentUsd: 5000, maxBudgetUsd: 5900 }),
    );

    expect(result.selected).toBeNull();
    expect(result.totalEstimatedCostUsd).toBeNull();
    expect(result.withinBudget).toBe(false);
    expect(result.rationale).toContain("Kombine Strateji");
    expect(result.rationale).toContain("bütçe");
  });
});

describe("optimizeStrategy — sınır durumları", () => {
  it("çok yüksek hedef HF'yi bütçe yetersizliğiyle reddeder", () => {
    const result = optimizeStrategy(
      withInput({ targetHealthFactor: 1_000_000_000, maxBudgetUsd: 10000 }),
    );

    expect(result.selected).toBeNull();
    expect(result.targetReached).toBe(false);
    expect(result.requiredDebtRepaymentUsd).toBeCloseTo(22000, 2);
    expect(result.requiredAdditionalCollateralUsd).toBeGreaterThan(1e12);
  });

  it("teminat sıfır ve borç varken borç geri ödemeyi seçer", () => {
    const result = optimizeStrategy(
      withInput({ collateralAmount: 0, maxBudgetUsd: 23000 }),
    );

    expect(result.currentHealthFactor).toBe(0);
    expect(result.selectedStrategy).toBe("debt-repayment");
    expect(result.debtRepaymentUsd).toBeCloseTo(22000, 8);
    expect(result.newHealthFactor).toBeNull();
    expect(result.totalEstimatedCostUsd).toBeCloseTo(22050, 8);
    expect(result.requiredAdditionalCollateralUsd).toBeCloseTo(40000, 8);
  });

  it("borç geri ödeme limiti tam gereken tutara eşitse borç geri ödemeyi seçer", () => {
    const result = optimizeStrategy(
      withInput({ maxDebtRepaymentUsd: 5500, maxBudgetUsd: 6000 }),
    );

    expect(result.selectedStrategy).toBe("debt-repayment");
    expect(result.debtRepaymentUsd).toBeCloseTo(5500, 8);
    expect(result.newHealthFactor).toBeCloseTo(1.5, 10);
  });

  it("alternatifleri uygunluk ve maliyete göre sıralar", () => {
    const allFeasible = optimizeStrategy(
      withInput({ maxBudgetUsd: 12000 }),
    );
    expect(allFeasible.selectedStrategy).toBe("debt-repayment");
    expect(allFeasible.alternatives.map((item) => item.strategy)).toEqual([
      "debt-repayment",
      "combined",
      "collateral-addition",
    ]);

    const combinedSelected = optimizeStrategy(
      withInput({ maxDebtRepaymentUsd: 5000, maxBudgetUsd: 7000 }),
    );
    expect(combinedSelected.selectedStrategy).toBe("combined");
    expect(
      combinedSelected.alternatives.map((item) => item.strategy),
    ).toEqual(["combined", "debt-repayment", "collateral-addition"]);
  });
});

describe("optimizeStrategy — girdi doğrulama", () => {
  it.each([
    1,
    0.99,
    0,
    -1,
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
  ])("geçersiz hedef Health Factor'ü reddeder: %s", (targetHealthFactor) => {
    expect(() =>
      optimizeStrategy(withInput({ targetHealthFactor })),
    ).toThrowError(EngineValidationError);
  });

  it.each([
    { collateralAmount: -1 },
    { collateralAmount: Number.NaN },
    { ethPriceUsd: 0 },
    { ethPriceUsd: -1 },
    { ethPriceUsd: Number.POSITIVE_INFINITY },
    { debtUsd: -1 },
    { debtUsd: Number.NaN },
    { liquidationThreshold: 0 },
    { liquidationThreshold: 1.1 },
    { maxBudgetUsd: -1 },
    { maxBudgetUsd: Number.NaN },
    { maxBudgetUsd: Number.POSITIVE_INFINITY },
    { transactionCostUsd: -1 },
    { transactionCostUsd: Number.NaN },
    { transactionCostUsd: Number.POSITIVE_INFINITY },
  ])("geçersiz optimizer girdisini reddeder: %o", (overrides) => {
    expect(() => optimizeStrategy(withInput(overrides))).toThrowError(
      EngineValidationError,
    );
  });

  it.each([
    -1,
    22000.01,
    Number.NaN,
    Number.POSITIVE_INFINITY,
  ])("geçersiz maksimum borç geri ödemesini reddeder: %s", (limit) => {
    expect(() =>
      optimizeStrategy(withInput({ maxDebtRepaymentUsd: limit })),
    ).toThrowError(EngineValidationError);
  });
});
