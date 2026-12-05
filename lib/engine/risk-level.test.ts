import { describe, expect, it } from "vitest";

import { RISK_SEVERITY_META } from "@/lib/constants";
import { EngineValidationError } from "@/lib/engine/errors";
import {
  getRiskBand,
  getRiskLabel,
  getRiskLevel,
  getRiskSeverity,
} from "@/lib/engine/risk-level";

describe("getRiskBand sınırları", () => {
  it.each([
    [2, "safe"],
    [1.999, "healthy"],
    [1.5, "healthy"],
    [1.499, "warning"],
    [1.2, "warning"],
    [1.199, "high"],
    [1, "high"],
    [0.999, "liquidation"],
    [0, "liquidation"],
  ] as const)("HF %s → %s bandı", (healthFactor, expectedLevel) => {
    expect(getRiskLevel(healthFactor)).toBe(expectedLevel);
  });

  it("borçsuz pozisyonu (null) güvenli kabul eder", () => {
    expect(getRiskLevel(null)).toBe("safe");
    expect(getRiskBand(null).label).toBe("Güvenli");
  });

  it("Infinity değerini defansif olarak güvenli kabul eder", () => {
    expect(getRiskLevel(Number.POSITIVE_INFINITY)).toBe("safe");
  });

  it("NaN değerini reddeder", () => {
    expect(() => getRiskBand(Number.NaN)).toThrowError(
      EngineValidationError,
    );
  });

  it("negatif ve -Infinity Health Factor değerlerini reddeder", () => {
    expect(() => getRiskBand(-0.1)).toThrowError(EngineValidationError);
    expect(() => getRiskBand(Number.NEGATIVE_INFINITY)).toThrowError(
      EngineValidationError,
    );
  });

  it("okunabilir risk etiketi döner", () => {
    expect(getRiskLabel(1.125)).toBe("Yüksek Risk");
    expect(getRiskLabel(null)).toBe("Güvenli");
  });
});

describe("getRiskSeverity", () => {
  it.each([
    [2, "safe"],
    [1.5, "safe"],
    [1.499, "moderate"],
    [1.2, "moderate"],
    [1.199, "high"],
    [1, "high"],
    [0.999, "critical"],
    [0, "critical"],
  ] as const)("HF %s → %s sınıfı", (healthFactor, expectedSeverity) => {
    expect(getRiskSeverity(healthFactor)).toBe(expectedSeverity);
  });

  it("borçsuz ve Infinity pozisyonları güvenli kabul eder", () => {
    expect(getRiskSeverity(null)).toBe("safe");
    expect(getRiskSeverity(Number.POSITIVE_INFINITY)).toBe("safe");
  });

  it("NaN, negatif ve -Infinity değerleri reddeder", () => {
    expect(() => getRiskSeverity(Number.NaN)).toThrowError(
      EngineValidationError,
    );
    expect(() => getRiskSeverity(-1)).toThrowError(EngineValidationError);
    expect(() => getRiskSeverity(Number.NEGATIVE_INFINITY)).toThrowError(
      EngineValidationError,
    );
  });

  it("dört seviyenin Türkçe meta etiketlerini tanımlar", () => {
    expect(RISK_SEVERITY_META.safe.label).toBe("Güvenli");
    expect(RISK_SEVERITY_META.moderate.label).toBe("Orta");
    expect(RISK_SEVERITY_META.high.label).toBe("Yüksek");
    expect(RISK_SEVERITY_META.critical.label).toBe("Kritik");
  });
});
