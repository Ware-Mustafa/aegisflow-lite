import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPercent } from "@/lib/format";
import type { Portfolio } from "@/lib/portfolio";

export function ProtocolParamsCard({
  portfolio,
  className,
}: {
  portfolio: Portfolio;
  className?: string;
}) {
  const params = [
    { label: "Teminat Varlığı", value: portfolio.collateral.symbol },
    { label: "Borç Varlığı", value: portfolio.debt.symbol },
    { label: "Maks. LTV", value: formatPercent(portfolio.maxLtv, 0) },
    {
      label: "Likidasyon Eşiği",
      value: formatPercent(portfolio.liquidationThreshold),
    },
    {
      label: "Likidasyon Cezası",
      value: formatPercent(portfolio.liquidationPenalty, 0),
    },
    { label: "Ağ", value: portfolio.network.name },
  ];

  return (
    <Card className={className}>
      <CardHeader className="border-b border-white/[0.06]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Protokol Parametreleri</CardTitle>
            <CardDescription>
              Demo portföy için varsayılan değerler
            </CardDescription>
          </div>
          <Badge
            variant="outline"
            className="border-amber-400/20 bg-amber-400/5 text-[10px] text-amber-300"
          >
            Demo
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <dl className="space-y-3">
          {params.map((param) => (
            <div
              key={param.label}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <dt className="text-muted-foreground">{param.label}</dt>
              <dd className="font-medium">{param.value}</dd>
            </div>
          ))}
        </dl>

        <p className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted-foreground">
          Değerler hackathon demosu için sabitlenmiştir. Cüzdan bağlantısı
          hazırdır; canlı zincir verisi ve akıllı sözleşme entegrasyonu henüz
          yoktur.
        </p>
      </CardContent>
    </Card>
  );
}
