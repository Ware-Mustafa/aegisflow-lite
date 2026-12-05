import { EngineValidationError } from "./errors";

/** Sonlu olmayan (NaN, ±Infinity) veya sayı olmayan değerleri reddeder. */
export function assertFiniteNumber(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new EngineValidationError(`${label} sonlu bir sayı olmalıdır.`);
  }
}

/** Sonlu ve sıfırdan küçük olmayan değerleri kabul eder. */
export function assertNonNegative(value: number, label: string): void {
  assertFiniteNumber(value, label);

  if (value < 0) {
    throw new EngineValidationError(`${label} negatif olamaz.`);
  }
}

/** Sonlu ve sıfırdan büyük değerleri kabul eder. */
export function assertPositive(value: number, label: string): void {
  assertFiniteNumber(value, label);

  if (value <= 0) {
    throw new EngineValidationError(`${label} sıfırdan büyük olmalıdır.`);
  }
}

/**
 * Likidasyon eşiği 0'dan büyük ve 1'e eşit veya küçük olmalıdır.
 * Örnek: 0.825 = %82.5
 */
export function assertLiquidationThreshold(value: number): void {
  assertFiniteNumber(value, "Likidasyon eşiği");

  if (value <= 0 || value > 1) {
    throw new EngineValidationError(
      "Likidasyon eşiği 0'dan büyük ve 1'e eşit veya küçük olmalıdır (örn. 0.825).",
    );
  }
}

/**
 * Aritmetik taşma sonucu Infinity/NaN oluşursa hesaplamayı durdurur.
 * Geçerli girdilerle bile çok büyük sayılar taşabilir.
 */
export function assertFiniteResult(value: number, label: string): number {
  if (!Number.isFinite(value)) {
    throw new EngineValidationError(
      `${label} hesaplanamadı: sonuç sonlu bir sayı değil.`,
    );
  }

  return value;
}
