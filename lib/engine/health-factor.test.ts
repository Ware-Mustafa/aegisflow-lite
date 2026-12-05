import { describe, expect, it } from "vitest";

import { EngineValidationError } from "@/lib/engine/errors";
import {
  calculateCollateralValue,
  calculateHealthFactor,
  calculateLiquidationPrice,
} from "@/lib/engine/health-factor";

const nonFiniteNumbers = [
  Number.NaN,
  Number.POSITIVE_INFINITY,
  Number.NEGATIVE_INFINITY,
] as const;

describe("calculateCollateralValue", () => {
  it("teminat adedi ile birim fiyatı çarpar", () => {
    expect(
      calculateCollateralValue({ collateralAmount: 10, priceUsd: 3000 }),
    ).toBe(30000);
  });

  it("ondalıklı teminat ve fiyatı destekler", () => {
    expect(
      calculateCollateralValue({ collateralAmount: 1.5, priceUsd: 2500 }),
    ).toBe(3750);
  });

  it("sıfır teminat için sıfır döner", () => {
    expect(
      calculateCollateralValue({ collateralAmount: 0, priceUsd: 3000 }),
    ).toBe(0);
  });

  it("negatif teminat adedini reddeder", () => {
    expect(() =>
      calculateCollateralValue({ collateralAmount: -1, priceUsd: 3000 }),
    ).toThrowError(EngineValidationError);
  });

  it("negatif fiyatı reddeder", () => {
    expect(() =>
      calculateCollateralValue({ collateralAmount: 10, priceUsd: -1 }),
    ).toThrowError(EngineValidationError);
  });

  it.each(nonFiniteNumbers)(
    "sonlu olmayan teminat adedini reddeder: %s",
    (value) => {
      expect(() =>
        calculateCollateralValue({ collateralAmount: value, priceUsd: 3000 }),
      ).toThrowError(EngineValidationError);
    },
  );

  it.each(nonFiniteNumbers)(
    "sonlu olmayan fiyatı reddeder: %s",
    (value) => {
      expect(() =>
        calculateCollateralValue({ collateralAmount: 10, priceUsd: value }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("aritmetik taşmayı reddeder", () => {
    expect(() =>
      calculateCollateralValue({
        collateralAmount: Number.MAX_VALUE,
        priceUsd: 2,
      }),
    ).toThrowError(EngineValidationError);
  });
});

describe("calculateHealthFactor", () => {
  it("demo portföyü için 1.125 döner", () => {
    expect(
      calculateHealthFactor({
        collateralUsd: 30000,
        debtUsd: 22000,
        liquidationThreshold: 0.825,
      }),
    ).toBeCloseTo(1.125, 12);
  });

  it("fiyat düşüşü sonrası teminat değeriyle yeniden hesaplanabilir", () => {
    expect(
      calculateHealthFactor({
        collateralUsd: 24000,
        debtUsd: 22000,
        liquidationThreshold: 0.825,
      }),
    ).toBeCloseTo(0.9, 12);
  });

  it("borç yoksa null döner (Infinity üretmez)", () => {
    expect(
      calculateHealthFactor({
        collateralUsd: 30000,
        debtUsd: 0,
        liquidationThreshold: 0.825,
      }),
    ).toBeNull();
  });

  it("teminat yoksa ve borç varsa 0 döner", () => {
    expect(
      calculateHealthFactor({
        collateralUsd: 0,
        debtUsd: 22000,
        liquidationThreshold: 0.825,
      }),
    ).toBe(0);
  });

  it("eşik 1.0 olduğunda teminat/borç oranını döner", () => {
    expect(
      calculateHealthFactor({
        collateralUsd: 30000,
        debtUsd: 22000,
        liquidationThreshold: 1,
      }),
    ).toBeCloseTo(1.3636363636, 10);
  });

  it.each([0, -0.1, 1.0001, 2])(
    "geçersiz likidasyon eşiğini reddeder: %s",
    (liquidationThreshold) => {
      expect(() =>
        calculateHealthFactor({
          collateralUsd: 30000,
          debtUsd: 22000,
          liquidationThreshold,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it.each(nonFiniteNumbers)(
    "sonlu olmayan likidasyon eşiğini reddeder: %s",
    (liquidationThreshold) => {
      expect(() =>
        calculateHealthFactor({
          collateralUsd: 30000,
          debtUsd: 22000,
          liquidationThreshold,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("negatif teminat değerini reddeder", () => {
    expect(() =>
      calculateHealthFactor({
        collateralUsd: -1,
        debtUsd: 22000,
        liquidationThreshold: 0.825,
      }),
    ).toThrowError(EngineValidationError);
  });

  it("negatif borcu reddeder", () => {
    expect(() =>
      calculateHealthFactor({
        collateralUsd: 30000,
        debtUsd: -1,
        liquidationThreshold: 0.825,
      }),
    ).toThrowError(EngineValidationError);
  });

  it.each(nonFiniteNumbers)(
    "sonlu olmayan teminat değerini reddeder: %s",
    (collateralUsd) => {
      expect(() =>
        calculateHealthFactor({
          collateralUsd,
          debtUsd: 22000,
          liquidationThreshold: 0.825,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it.each(nonFiniteNumbers)(
    "sonlu olmayan borcu reddeder: %s",
    (debtUsd) => {
      expect(() =>
        calculateHealthFactor({
          collateralUsd: 30000,
          debtUsd,
          liquidationThreshold: 0.825,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("aritmetik taşmayı reddeder", () => {
    expect(() =>
      calculateHealthFactor({
        collateralUsd: Number.MAX_VALUE,
        debtUsd: 0.5,
        liquidationThreshold: 1,
      }),
    ).toThrowError(EngineValidationError);
  });
});

describe("calculateLiquidationPrice", () => {
  it("demo portföyü için yaklaşık 2,666.67 döner", () => {
    expect(
      calculateLiquidationPrice({
        debtUsd: 22000,
        liquidationThreshold: 0.825,
        collateralAmount: 10,
      }),
    ).toBeCloseTo(2666.6666667, 6);
  });

  it("borç yoksa null döner", () => {
    expect(
      calculateLiquidationPrice({
        debtUsd: 0,
        liquidationThreshold: 0.825,
        collateralAmount: 10,
      }),
    ).toBeNull();
  });

  it("teminat adedi 0 ise null döner", () => {
    expect(
      calculateLiquidationPrice({
        debtUsd: 22000,
        liquidationThreshold: 0.825,
        collateralAmount: 0,
      }),
    ).toBeNull();
  });

  it("eşik 1.0 olduğunda borç/teminat oranını döner", () => {
    expect(
      calculateLiquidationPrice({
        debtUsd: 22000,
        liquidationThreshold: 1,
        collateralAmount: 10,
      }),
    ).toBeCloseTo(2200, 10);
  });

  it.each([0, -0.1, 1.1])(
    "geçersiz likidasyon eşiğini reddeder: %s",
    (liquidationThreshold) => {
      expect(() =>
        calculateLiquidationPrice({
          debtUsd: 22000,
          liquidationThreshold,
          collateralAmount: 10,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("negatif borcu reddeder", () => {
    expect(() =>
      calculateLiquidationPrice({
        debtUsd: -1,
        liquidationThreshold: 0.825,
        collateralAmount: 10,
      }),
    ).toThrowError(EngineValidationError);
  });

  it("negatif teminat adedini reddeder", () => {
    expect(() =>
      calculateLiquidationPrice({
        debtUsd: 22000,
        liquidationThreshold: 0.825,
        collateralAmount: -1,
      }),
    ).toThrowError(EngineValidationError);
  });

  it.each(nonFiniteNumbers)(
    "sonlu olmayan borcu reddeder: %s",
    (debtUsd) => {
      expect(() =>
        calculateLiquidationPrice({
          debtUsd,
          liquidationThreshold: 0.825,
          collateralAmount: 10,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it.each(nonFiniteNumbers)(
    "sonlu olmayan teminat adedini reddeder: %s",
    (collateralAmount) => {
      expect(() =>
        calculateLiquidationPrice({
          debtUsd: 22000,
          liquidationThreshold: 0.825,
          collateralAmount,
        }),
      ).toThrowError(EngineValidationError);
    },
  );

  it("aritmetik taşmayı reddeder", () => {
    expect(() =>
      calculateLiquidationPrice({
        debtUsd: Number.MAX_VALUE,
        liquidationThreshold: 0.5,
        collateralAmount: 0.5,
      }),
    ).toThrowError(EngineValidationError);
  });
});
