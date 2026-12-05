import { describe, expect, it } from "vitest";

import { EngineValidationError } from "@/lib/engine/errors";
import {
  demoPortfolio,
  getPortfolioMetrics,
  type Portfolio,
} from "@/lib/portfolio";

describe("getPortfolioMetrics", () => {
  it("demo portföy metriklerini hesaplar", () => {
    const metrics = getPortfolioMetrics(demoPortfolio);

    expect(metrics.collateralUsd).toBe(30000);
    expect(metrics.debtUsd).toBe(22000);
    expect(metrics.ltv).toBeCloseTo(0.7333333333, 10);
    expect(metrics.healthFactor).toBeCloseTo(1.125, 12);
    expect(metrics.liquidationPrice).toBeCloseTo(2666.6666667, 6);
    expect(metrics.priceBuffer).toBeCloseTo(0.1111111111, 10);
    expect(metrics.thresholdBuffer).toBeCloseTo(0.0916666667, 10);
    expect(metrics.riskLevel).toBe("high");
  });

  it("borçsuz portföyde HF ve likidasyon fiyatı null döner", () => {
    const noDebt: Portfolio = {
      ...demoPortfolio,
      debt: { ...demoPortfolio.debt, amountUsd: 0 },
    };

    const metrics = getPortfolioMetrics(noDebt);

    expect(metrics.healthFactor).toBeNull();
    expect(metrics.liquidationPrice).toBeNull();
    expect(metrics.ltv).toBe(0);
    expect(metrics.priceBuffer).toBe(1);
    expect(metrics.riskLevel).toBe("safe");
  });

  it("teminat yoksa ve borç varsa kritik sonuç üretir", () => {
    const noCollateral: Portfolio = {
      ...demoPortfolio,
      collateral: { ...demoPortfolio.collateral, amount: 0 },
    };

    const metrics = getPortfolioMetrics(noCollateral);

    expect(metrics.collateralUsd).toBe(0);
    expect(metrics.healthFactor).toBe(0);
    expect(metrics.liquidationPrice).toBeNull();
    expect(metrics.ltv).toBe(1);
    expect(metrics.priceBuffer).toBe(0);
    expect(metrics.riskLevel).toBe("liquidation");
  });

  it("geçersiz likidasyon eşiğini reddeder", () => {
    const invalidPortfolio: Portfolio = {
      ...demoPortfolio,
      liquidationThreshold: 1.2,
    };

    expect(() => getPortfolioMetrics(invalidPortfolio)).toThrowError(
      EngineValidationError,
    );
  });

  it("negatif borcu reddeder", () => {
    const invalidPortfolio: Portfolio = {
      ...demoPortfolio,
      debt: { ...demoPortfolio.debt, amountUsd: -1 },
    };

    expect(() => getPortfolioMetrics(invalidPortfolio)).toThrowError(
      EngineValidationError,
    );
  });

  it("negatif teminat adedini reddeder", () => {
    const invalidPortfolio: Portfolio = {
      ...demoPortfolio,
      collateral: { ...demoPortfolio.collateral, amount: -1 },
    };

    expect(() => getPortfolioMetrics(invalidPortfolio)).toThrowError(
      EngineValidationError,
    );
  });
});
