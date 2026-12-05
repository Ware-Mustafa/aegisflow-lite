import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const TONE_STYLES = {
  blue: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  green: "border-risk-safe/20 bg-risk-safe/10 text-risk-safe",
  orange: "border-risk-high/20 bg-risk-high/10 text-risk-high",
  red: "border-risk-critical/20 bg-risk-critical/10 text-risk-critical",
} as const;

type KpiCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof TONE_STYLES;
  badge?: ReactNode;
};

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
  badge,
}: KpiCardProps) {
  return (
    <Card className="relative overflow-hidden transition-colors hover:ring-foreground/20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />
      <CardContent>
        <div className="flex items-start justify-between gap-2 sm:gap-3">
          <p className="min-w-0 truncate pt-1 text-[9px] font-medium tracking-[0.06em] text-muted-foreground uppercase min-[430px]:text-[11px] min-[430px]:tracking-[0.14em]">
            {label}
          </p>
          <span
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-lg border min-[430px]:size-8 sm:size-10 sm:rounded-xl",
              TONE_STYLES[tone],
            )}
          >
            <Icon className="size-3.5 sm:size-[18px]" />
          </span>
        </div>
        <p className="mt-1.5 truncate text-[22px] leading-tight font-semibold tracking-tight tabular-nums sm:text-2xl xl:text-[27px]">
          {value}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5 sm:mt-3 sm:min-h-6">
          {badge}
          {hint ? (
            <p className="min-w-0 text-[11px] text-muted-foreground sm:text-xs">
              {hint}
            </p>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
