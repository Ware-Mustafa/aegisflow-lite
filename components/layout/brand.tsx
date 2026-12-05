import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function Brand({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-3", className)}
      aria-label="AegisFlow Lite ana sayfa"
    >
      <span className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-400 shadow-lg shadow-blue-500/25 transition-transform group-hover:scale-105">
        <ShieldCheck className="size-5 text-white" strokeWidth={2.2} />
        <span className="absolute inset-0 rounded-xl ring-1 ring-white/20" />
      </span>
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="flex items-center gap-1.5 text-sm font-semibold tracking-tight text-foreground">
          AegisFlow
          <Badge
            variant="outline"
            className="h-4 rounded-md border-blue-400/30 bg-blue-400/10 px-1 text-[9px] font-semibold tracking-wider text-blue-300"
          >
            LITE
          </Badge>
        </span>
        <span className="truncate text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          DeFi Risk Intelligence
        </span>
      </span>
    </Link>
  );
}
