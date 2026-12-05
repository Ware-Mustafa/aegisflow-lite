import {
  RISK_BANDS,
  type RiskBand,
  type RiskLevel,
  type RiskSeverity,
} from "@/lib/constants";
import { EngineValidationError } from "./errors";

function assertValidHealthFactor(healthFactor: number): void {
  if (Number.isNaN(healthFactor)) {
    throw new EngineValidationError("Health Factor NaN olamaz.");
  }

  if (
    healthFactor === Number.NEGATIVE_INFINITY ||
    healthFactor < 0
  ) {
    throw new EngineValidationError("Health Factor negatif olamaz.");
  }
}

/**
 * Health Factor değerini 5 seviyeli detaylı risk bandına dönüştürür.
 *
 * - `null` (borç yok) güvenli kabul edilir.
 * - `Infinity` yalnızca defansif olarak güvenli kabul edilir; motor
 *   artık Infinity üretmez.
 * - `NaN` ve negatif değerler `EngineValidationError` fırlatır.
 */
export function getRiskBand(healthFactor: number | null): RiskBand {
  if (
    healthFactor === null ||
    healthFactor === Number.POSITIVE_INFINITY
  ) {
    return RISK_BANDS[0];
  }

  assertValidHealthFactor(healthFactor);

  const band = RISK_BANDS.find(
    (item) => healthFactor >= item.min && healthFactor < item.max,
  );

  return band ?? RISK_BANDS[RISK_BANDS.length - 1];
}

export function getRiskLevel(healthFactor: number | null): RiskLevel {
  return getRiskBand(healthFactor).level;
}

export function getRiskLabel(healthFactor: number | null): string {
  return getRiskBand(healthFactor).label;
}

/**
 * Health Factor değerini 4 seviyeli operasyonel risk sınıfına dönüştürür:
 *
 * - Güvenli  : HF ≥ 1.50
 * - Orta     : 1.20 ≤ HF < 1.50
 * - Yüksek   : 1.00 ≤ HF < 1.20
 * - Kritik   : HF < 1.00
 *
 * Sınır değerleri üst banda dahildir (örn. 1.20 → Orta, 1.00 → Yüksek).
 */
export function getRiskSeverity(
  healthFactor: number | null,
): RiskSeverity {
  if (
    healthFactor === null ||
    healthFactor === Number.POSITIVE_INFINITY
  ) {
    return "safe";
  }

  assertValidHealthFactor(healthFactor);

  if (healthFactor >= 1.5) return "safe";
  if (healthFactor >= 1.2) return "moderate";
  if (healthFactor >= 1) return "high";

  return "critical";
}
