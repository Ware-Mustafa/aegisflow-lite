import { Coins, Gauge, Landmark, type LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatAmount, formatHf, formatUsd } from "@/lib/format";
import type { OptimizerResult } from "@/lib/optimizer";

export function RequiredAmountsCard({
  result,
}: {
  result: OptimizerResult | null;
}) {
  return (
    <Card>
      <CardHeader className="border-b border-white/[0.06]">
        <CardTitle className="text-base">Hedef Analizi</CardTitle>
        <CardDescription>
          Hedefe tek başına ulaşmak için gereken tutarlar
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {result ? (
          <>
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div>
                <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Mevcut HF
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {formatHf(result.currentHealthFactor)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  Hedef HF
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums">
                  {result.targetHealthFactor.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <RequirementRow
                icon={Landmark}
                label="Yalnızca borç geri ödeme"
                value={formatUsd(result.requiredDebtRepaymentUsd)}
                hint="Hedefe ulaşmak için gereken borç ödemesi"
              />
              <RequirementRow
                icon={Coins}
                label="Yalnızca teminat ekleme"
                value={formatUsd(result.requiredAdditionalCollateralUsd)}
                hint={`${formatAmount(result.requiredAdditionalCollateralAmount, 4)} ETH ek teminat`}
              />
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <Gauge className="mt-0.5 size-4 shrink-0 text-blue-400" />
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Bu iki tutar, hedef Health Factor&apos;e tek bir stratejiyle
                ulaşmak için gereken üst sınırları gösterir. Optimizer bütçe ve
                borç limitine göre en düşük maliyetli kombinasyonu seçer.
              </p>
            </div>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            Geçerli bir hedef ve bütçe girildiğinde hedef analizi görünecek.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function RequirementRow({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium">{label}</p>
          <p className="text-sm font-semibold tabular-nums">{value}</p>
        </div>
        <p className="mt-0.5 text-[10px] text-muted-foreground">{hint}</p>
      </div>
    </div>
  );
}
