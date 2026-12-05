export const APP_NAME = "AegisFlow Lite";
export const APP_TAGLINE = "DeFi Risk Intelligence";

export type RiskLevel = "safe" | "healthy" | "warning" | "high" | "liquidation";

/**
 * 4 seviyeli operasyonel risk sınıfı.
 * Detaylı UI bantları 5 seviyedir; bu tip Faz 3'teki simülatör ve
 * optimizer kararları için sadeleştirilmiş sınıflandırmadır.
 */
export type RiskSeverity = "safe" | "moderate" | "high" | "critical";

export const RISK_SEVERITY_META: Record<
  RiskSeverity,
  { label: string; rangeLabel: string; description: string }
> = {
  safe: {
    label: "Güvenli",
    rangeLabel: "HF ≥ 1.50",
    description: "Likidasyon riski düşük; tampon yeterli.",
  },
  moderate: {
    label: "Orta",
    rangeLabel: "1.20 ≤ HF < 1.50",
    description: "Tampon daralıyor; fiyat şokları izlenmeli.",
  },
  high: {
    label: "Yüksek",
    rangeLabel: "1.00 ≤ HF < 1.20",
    description: "Likidasyon riski yüksek; koruma stratejisi gerekli.",
  },
  critical: {
    label: "Kritik",
    rangeLabel: "HF < 1.00",
    description: "Likidasyon bölgesi; acil aksiyon gerekli.",
  },
};

export type RiskBand = {
  level: RiskLevel;
  label: string;
  rangeLabel: string;
  min: number;
  max: number;
};

/**
 * Health Factor risk bantları. Üst sınır dahil değildir:
 * 2.00 → güvenli, 1.50 → sağlıklı, 1.20 → uyarı, 1.00 → yüksek risk.
 * 1.00 altı likidasyon bölgesidir.
 */
export const RISK_BANDS: RiskBand[] = [
  {
    level: "safe",
    label: "Güvenli",
    rangeLabel: "≥ 2.00",
    min: 2,
    max: Number.POSITIVE_INFINITY,
  },
  {
    level: "healthy",
    label: "Sağlıklı",
    rangeLabel: "1.50 – 2.00",
    min: 1.5,
    max: 2,
  },
  {
    level: "warning",
    label: "Uyarı",
    rangeLabel: "1.20 – 1.50",
    min: 1.2,
    max: 1.5,
  },
  {
    level: "high",
    label: "Yüksek Risk",
    rangeLabel: "1.00 – 1.20",
    min: 1,
    max: 1.2,
  },
  {
    level: "liquidation",
    label: "Likidasyon",
    rangeLabel: "< 1.00",
    min: 0,
    max: 1,
  },
];

export const RISK_STYLES: Record<
  RiskLevel,
  { text: string; badge: string; dot: string; bar: string }
> = {
  safe: {
    text: "text-risk-safe",
    badge: "border-risk-safe/30 bg-risk-safe/10 text-risk-safe",
    dot: "bg-risk-safe",
    bar: "bg-risk-safe",
  },
  healthy: {
    text: "text-risk-healthy",
    badge: "border-risk-healthy/30 bg-risk-healthy/10 text-risk-healthy",
    dot: "bg-risk-healthy",
    bar: "bg-risk-healthy",
  },
  warning: {
    text: "text-risk-warning",
    badge: "border-risk-warning/30 bg-risk-warning/10 text-risk-warning",
    dot: "bg-risk-warning",
    bar: "bg-risk-warning",
  },
  high: {
    text: "text-risk-high",
    badge: "border-risk-high/30 bg-risk-high/10 text-risk-high",
    dot: "bg-risk-high",
    bar: "bg-risk-high",
  },
  liquidation: {
    text: "text-risk-critical",
    badge: "border-risk-critical/30 bg-risk-critical/10 text-risk-critical",
    dot: "bg-risk-critical",
    bar: "bg-risk-critical",
  },
};
