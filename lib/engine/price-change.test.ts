import { describe, expect, it } from "vitest";

import { EngineValidationError } from "@/lib/engine/errors";
import { calculateHealthFactor } from "@/lib/engine/health-factor";
import { calculatePriceChangeImpact } from "@/lib/engine/price-change";

const nonFiniteNumbers = [
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
] as const;

describe("calculatePriceChangeImpact", () => {
  it("%20 düşüşte teminat değerini 24,000 USD'ye indirir", () => {
    const result = calculatePriceChangeImpact({
      collateralAmount: 10,
      currentPriceUsd: 3000,
      priceChangeRatio: -0.2,
    });

    expect(result.newPriceUsd).toBeCloseTo(2400, 10);
    expect(result.collateralValueUsd).toBeCloseTo(24000, 10);
    expect(result.changeUsd).toBeCloseTo(-6000, 10);
  });

  it("%10 artışta teminat değerini 33,000 USD'ye çıkarır", () => {
    const result = calculatePriceChangeImpact({
      collateralAmount: 10,
      currentPriceUsd: 3000,
      priceChangeRatio: 0.1,
    });

    expect(result.newPriceUsd).toBeCloseTo(3300, 10);
    expect(result.collateralValueUsd).toBeCloseTo(33000, 10);
    expect(result.changeUsd).toBeCloseTo(3000, 10);
  });

  it("%0 değişimde değerleri korur", () => {
    const result = calculatePriceChangeImpact({
      collateralAmount: 10,
      currentPriceUsd: 3000,
      priceChangeRatio: 0,
    });

    expect(result.newPriceUsd).toBe(3000);
    expect(result.collateralValueUsd).toBe(30000);
    expect(result.changeUsd).toBe(0);
  });

  it("%99 düşüşte dahi pozitif fiyat üretir", () => {
    const result = calculatePriceChangeImpact({
      collateralAmount: 10,
      currentPriceUsd: 3000,
      priceChangeRatio: -0.99,
    });

    expect(result.newPriceUsd).toBeCloseTo(30, 10);
    expect(result.collateralValueUsd).toBeCloseTo(300, 10);
    expect(result.changeUsd).toBeCloseTo(-29700, 10);
  });

  it("teminat yoksa değer değişimi 0'dır", () => {
    const result = calculatePriceChangeImpact({
      collateralAmount: 0,
      currentPriceUsd: 3000,
      priceChangeRatio: -0.2,
    });

    expect(result.newPriceUsd).toBeCloseTo(2400, 10);
    expect(result.collateralValueUsd).toBe(0);
    expect(result.changeUsd).toBe(0);
  });

  it("fiyat şokunu Health Factor'a bağlar", () => {
    const impact = calculatePriceChangeImpact({
      collateralAmount: 10,
      currentPriceUsd: 3000,
      priceChangeRatio: -0.2,
    });

    const healthFactor = calculateHealthFactor({
      collateralUsd: impact.collateralValueUsd,
      debtUsd: 22000,
      liquidationThreshold: 0.825,
    });

    expect(healthFactor).toBeCloseTo(0.9, 10);
  });

  it("-%100 ve altındaki düşüşleri reddeder", () => {
    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: 10,
        currentPriceUsd: 3000,
        priceChangeRatio: -1,
      }),
    ).toThrowError(EngineValidationError);

    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: 10,
        currentPriceUsd: 3000,
        priceChangeRatio: -1.5,
      }),
    ).toThrowError(EngineValidationError);
  });

  it("negatif teminat adedini reddeder", () => {
    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: -1,
        currentPriceUsd: 3000,
        priceChangeRatio: -0.2,
      }),
    ).toThrowError(EngineValidationError);
  });

  it("sıfır veya negatif güncel fiyatı reddeder", () => {
    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: 10,
        currentPriceUsd: 0,
        priceChangeRatio: -0.2,
      }),
    ).toThrowError(EngineValidationError);

    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: 10,
        currentPriceUsd: -3000,
        priceChangeRatio: -0.2,
      }),
    ).toThrowError(EngineValidationError);
  });

  it.each(nonFiniteNumbers)(
    "sonlu olmayan güncel fiyatı reddeder: %s",
    (currentPriceUsd) => {
      expect(() =>
        calculatePriceChangeImpact({
          collateralAmount: 10,
          currentPriceUsd,
          priceChangeRatio: -0.2,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it.each(nonFiniteNumbers)(
    "sonlu olmayan fiyat değişimini reddeder: %s",
    (priceChangeRatio) => {
      expect(() =>
        calculatePriceChangeImpact({
          collateralAmount: 10,
          currentPriceUsd: 3000,
          priceChangeRatio,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("aritmetik taşmayı reddeder", () => {
    expect(() =>
      calculatePriceChangeImpact({
        collateralAmount: Number.MAX_VALUE / 2,
        currentPriceUsd: 2,
        priceChangeRatio: 1,
      }),
    ).toThrowError(EngineValidationError);
  });
});
