import {
  assertFiniteResult,
  assertLiquidationThreshold,
  assertNonNegative,
} from "./validation";

export type CollateralValueParams = {
  /** Teminatın birim adedi (örn. 10 ETH) */
  collateralAmount: number;
  /** Teminatın birim fiyatı (USD) */
  priceUsd: number;
};

/**
 * Teminat değeri = Teminat adedi × Birim fiyat.
 * Negatif veya sonlu olmayan girdiler reddedilir.
 */
export function calculateCollateralValue({
  collateralAmount,
  priceUsd,
}: CollateralValueParams): number {
  assertNonNegative(collateralAmount, "Teminat adedi");
  assertNonNegative(priceUsd, "Teminat fiyatı");

  return assertFiniteResult(
    collateralAmount * priceUsd,
    "Teminat değeri",
  );
}

export type HealthFactorParams = {
  /** Teminatın USD cinsinden toplam değeri */
  collateralUsd: number;
  /** Borcun USD cinsinden toplam değeri */
  debtUsd: number;
  /** Likidasyon eşiği (0–1 arası, örn. 0.825) */
  liquidationThreshold: number;
};

/**
 * Aave benzeri Health Factor hesabı:
 * HF = (Teminat USD × Likidasyon Eşiği) / Borç USD
 *
 * Davranış:
 * - Borç 0 ise likidasyon riski yoktur ve `null` döner (Infinity üretilmez).
 * - Teminat 0 ve borç > 0 ise HF = 0'dır (anında likidasyon bölgesi).
 * - Geçersiz girdiler `EngineValidationError` fırlatır.
 */
export function calculateHealthFactor({
  collateralUsd,
  debtUsd,
  liquidationThreshold,
}: HealthFactorParams): number | null {
  assertNonNegative(collateralUsd, "Teminat değeri");
  assertNonNegative(debtUsd, "Borç değeri");
  assertLiquidationThreshold(liquidationThreshold);

  if (debtUsd === 0) return null;
  if (collateralUsd === 0) return 0;

  return assertFiniteResult(
    (collateralUsd * liquidationThreshold) / debtUsd,
    "Health Factor",
  );
}

export type LiquidationPriceParams = {
  /** Borcun USD cinsinden toplam değeri */
  debtUsd: number;
  /** Likidasyon eşiği (0–1 arası) */
  liquidationThreshold: number;
  /** Teminatın birim adedi (örn. 10 ETH) */
  collateralAmount: number;
};

/**
 * Pozisyonun likide olacağı teminat birim fiyatı.
 * HF = 1 olduğu nokta: fiyat = Borç / (Eşik × Teminat Adedi)
 *
 * Davranış:
 * - Borç 0 ise likidasyon yoktur ve `null` döner.
 * - Teminat adedi 0 ise fiyat hesaplanamaz; `null` döner.
 * - Geçersiz girdiler `EngineValidationError` fırlatır.
 */
export function calculateLiquidationPrice({
  debtUsd,
  liquidationThreshold,
  collateralAmount,
}: LiquidationPriceParams): number | null {
  assertNonNegative(debtUsd, "Borç değeri");
  assertLiquidationThreshold(liquidationThreshold);
  assertNonNegative(collateralAmount, "Teminat adedi");

  if (debtUsd === 0) return null;
  if (collateralAmount === 0) return null;

  return assertFiniteResult(
    debtUsd / (liquidationThreshold * collateralAmount),
    "Likidasyon fiyatı",
  );
}
