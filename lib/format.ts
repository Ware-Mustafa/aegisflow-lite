const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUsd(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "—";
  }

  return usdFormatter.format(value);
}

/** Grafik eksenleri için kısa USD formatı: $3.0k, $950. */
export function formatUsdCompact(value: number): string {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) >= 1000) {
    return `$${(value / 1000).toFixed(1)}k`;
  }

  return `$${value.toFixed(0)}`;
}

export function formatAmount(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return "—";

  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function formatPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";

  return `%${(value * 100).toFixed(digits)}`;
}

/**
 * Health Factor formatlar.
 * - `null` = borç yok → "∞" (likidasyon riski yok).
 * - Sonlu olmayan değerler → "—".
 */
export function formatHf(value: number | null): string {
  if (value === null) return "∞";
  if (!Number.isFinite(value)) return "—";

  return value.toFixed(2);
}
