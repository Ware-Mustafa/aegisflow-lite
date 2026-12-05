import { Bell } from "lucide-react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { WalletHeaderStatus } from "@/components/wallet/wallet-header-status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type HeaderProps = {
  title: string;
  description: string;
};

export function Header({ title, description }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-background/80 shadow-[0_18px_45px_-28px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <div className="flex h-16 items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <MobileNav />

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold tracking-tight sm:text-base">
            {title}
          </h1>
          <p className="hidden truncate text-xs text-muted-foreground sm:block">
            {description}
          </p>
        </div>

        <Badge
          variant="outline"
          className="hidden gap-1.5 border-emerald-400/20 bg-emerald-400/5 text-emerald-300 md:inline-flex"
        >
          <span className="size-1.5 rounded-full bg-emerald-400" />
          Demo Portföy
        </Badge>

        <WalletHeaderStatus />

        <Button
          variant="ghost"
          size="icon"
          className="relative size-10 text-muted-foreground hover:text-foreground"
          aria-label="Bildirimler (yakında)"
          disabled
        >
          <Bell className="size-4" />
          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-blue-400" />
        </Button>

        <div
          className="hidden size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-cyan-400 to-blue-600 text-[10px] font-semibold text-white shadow-lg shadow-blue-500/25 ring-2 ring-white/15 min-[400px]:flex"
          title="Demo kullanıcı"
        >
          MA
        </div>
      </div>
    </header>
  );
}
