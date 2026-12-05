import { cn } from "@/lib/utils";

const SCALE_MIN = 0.9;
const SCALE_MAX = 2.2;

const SEGMENTS = [
  { from: 0.9, to: 1.0, className: "bg-risk-critical" },
  { from: 1.0, to: 1.2, className: "bg-risk-high" },
  { from: 1.2, to: 1.5, className: "bg-risk-warning" },
  { from: 1.5, to: 2.0, className: "bg-risk-healthy" },
  { from: 2.0, to: 2.2, className: "bg-risk-safe" },
] as const;

const TICKS = [
  { value: 1.0, label: "1.0" },
  { value: 1.2, label: "1.2" },
  { value: 1.5, label: "1.5" },
  { value: 2.0, label: "2.0+" },
] as const;

function toPercent(value: number): number {
  return ((value - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100;
}

export function HealthFactorGauge({ value }: { value: number | null }) {
  // Borç yoksa (null) pozisyon güvenli kabul edilir; iğne ölçeğin sonuna gider.
  const safeValue =
    typeof value === "number" && Number.isFinite(value) ? value : SCALE_MAX;
  const clamped = Math.min(Math.max(safeValue, SCALE_MIN), SCALE_MAX);
  const position = toPercent(clamped);

  return (
    <div>
      <div className="relative pt-3">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full">
          {SEGMENTS.map((segment) => (
            <div
              key={segment.from}
              className={cn("h-full", segment.className)}
              style={{
                width: `${((segment.to - segment.from) / (SCALE_MAX - SCALE_MIN)) * 100}%`,
              }}
            />
          ))}
        </div>

        <div
          className="absolute top-0 -translate-x-1/2"
          style={{ left: `${position}%` }}
          aria-hidden="true"
        >
          <div className="mx-auto size-2 rotate-45 rounded-[2px] border border-white/70 bg-white shadow-[0_0_12px_rgba(255,255,255,0.55)]" />
        </div>
      </div>

      <div className="relative mt-2 h-4">
        {TICKS.map((tick) => (
          <span
            key={tick.value}
            className="absolute -translate-x-1/2 text-[10px] text-muted-foreground tabular-nums"
            style={{ left: `${toPercent(tick.value)}%` }}
          >
            {tick.label}
          </span>
        ))}
      </div>
    </div>
  );
}
