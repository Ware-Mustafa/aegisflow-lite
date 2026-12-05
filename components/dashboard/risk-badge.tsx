import { Badge } from "@/components/ui/badge";
import { RISK_BANDS, RISK_STYLES, type RiskLevel } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function RiskBadge({
  level,
  className,
}: {
  level: RiskLevel;
  className?: string;
}) {
  const band =
    RISK_BANDS.find((item) => item.level === level) ??
    RISK_BANDS[RISK_BANDS.length - 1];
  const styles = RISK_STYLES[level];

  return (
    <Badge
      variant="outline"
      className={cn(
        "h-6 gap-1.5 border px-2.5 text-[11px] font-medium",
        styles.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", styles.dot)} />
      {band.label}
    </Badge>
  );
}
