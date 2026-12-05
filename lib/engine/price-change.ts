import { EngineValidationError } from "./errors";
import {
  assertFiniteNumber,
  assertFiniteResult,
  assertNonNegative,
  assertPositive,
} from "./validation";

export type PriceChangeImpactParams = {
  /** Teminatın birim adedi (örn. 10 ETH) */
  collateralAmount: number;
  /** Güncel birim fiyat (USD); pozitif olmalıdır */
  currentPriceUsd: number;
  /**
   * Oran olarak fiyat değişimi:
   * -0.2 = %20 düşüş, 0.1 = %10 artış.
   * -1 veya altı reddedilir (fiyat pozitif kalmalıdır).
   */
  priceChangeRatio: number;
};

export type PriceChangeImpact = {
  /** Değişim sonrası birim fiyat (USD) */
  newPriceUsd: number;
  /** Değişim sonrası teminatın USD değeri */
  collateralValueUsd: number;
  /** Teminat değerindeki mutlak değişim (USD, negatif olabilir) */
  changeUsd: number;
};

/**
 * ETH fiyat değişiminin teminat değerine etkisini hesaplar.
 * Teminat adedi sabit kabul edilir; yalnızca fiyat şoku uygulanır.
 *
 * Bu fonksiyon simülasyon UI'ından bağımsızdır; Faz 3'teki
 * Risk Simulator tarafından kullanılacaktır.
 */
export function calculatePriceChangeImpact({
  collateralAmount,
  currentPriceUsd,
  priceChangeRatio,
}: PriceChangeImpactParams): PriceChangeImpact {
  assertNonNegative(collateralAmount, "Teminat adedi");
  assertPositive(currentPriceUsd, "Güncel fiyat");
  assertFiniteNumber(priceChangeRatio, "Fiyat değişimi");

  if (priceChangeRatio <= -1) {
    throw new EngineValidationError(
      "Fiyat değişimi -%100 veya altında olamaz; yeni fiyat pozitif kalmalıdır.",
    );
  }

  const newPriceUsd = assertFiniteResult(
    currentPriceUsd * (1 + priceChangeRatio),
    "Yeni fiyat",
  );
  const currentValueUsd = assertFiniteResult(
    collateralAmount * currentPriceUsd,
    "Mevcut teminat değeri",
  );
  const collateralValueUsd = assertFiniteResult(
    collateralAmount * newPriceUsd,
    "Yeni teminat değeri",
  );
  const changeUsd = assertFiniteResult(
    collateralValueUsd - currentValueUsd,
    "Teminat değeri değişimi",
  );

  return {
    newPriceUsd,
    collateralValueUsd,
    changeUsd,
  };
}
