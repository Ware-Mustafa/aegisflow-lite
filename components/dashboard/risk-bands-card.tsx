import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RISK_BANDS, RISK_STYLES, type RiskLevel } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function RiskBandsCard({
  currentLevel,
  className,
}: {
  currentLevel: RiskLevel;
  className?: string;
}) {
  return (
    <Card className={className}>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Risk Bantları</CardTitle>
            <CardDescription>
              Health Factor değerine göre risk sınıflandırması
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className="border-blue-400/20 bg-blue-400/5 text-[10px] text-blue-300"
          >
            5 seviye
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-1.5">
        {RISK_BANDS.map((band) => {
          const active = band.level === currentLevel;
          const styles = RISK_STYLES[band.level];

          return (
            <div
              key={band.level}
              className={cn(
                "flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 transition-colors",
                active
                  ? "border-white/[0.08] bg-white/[0.04]"
                  : "hover:bg-white/[0.02]",
              )}
            >
              <span
                className={cn("size-2 shrink-0 rounded-full", styles.dot)}
              />
              <span className="w-24 shrink-0 text-sm font-medium">
                {band.label}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {band.rangeLabel}
              </span>
              {active ? (
                <Badge
                  variant="outline"
                  className={cn(
                    "ml-auto h-5 border px-2 text-[10px]",
                    styles.badge,
                  )}
                >
                  Aktif
                </Badge>
              ) : null}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
