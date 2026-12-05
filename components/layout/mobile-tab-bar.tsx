"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutDashboard,
  Lightbulb,
  SlidersHorizontal,
  Sparkles,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useConnection } from "wagmi";

import { isSupportedMonadChain } from "@/lib/wallet/monad";
import { cn } from "@/lib/utils";

type TabItem = {
  title: string;
  href: string;
  icon: LucideIcon;
};

const TABS: TabItem[] = [
  { title: "Panel", href: "/", icon: LayoutDashboard },
  { title: "Simülatör", href: "/simulator", icon: Activity },
  { title: "Optimizer", href: "/optimizer", icon: SlidersHorizontal },
  { title: "İçgörüler", href: "/insights", icon: Lightbulb },
  { title: "AI", href: "/ai", icon: Sparkles },
  { title: "Cüzdan", href: "/wallet", icon: Wallet },
];

export function MobileTabBar() {
  const pathname = usePathname();
  const connection = useConnection();
  const walletSupported = isSupportedMonadChain(connection.chainId);

  return (
    <nav
      aria-label="Mobil gezinme"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#060b16]/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-18px_45px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-xl grid-cols-6 gap-1 px-2 py-1.5">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;
          const isWalletTab = tab.href === "/wallet";

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[10px] font-medium transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
                active
                  ? "bg-gradient-to-b from-blue-500/20 to-cyan-400/10 text-white ring-1 ring-blue-400/25"
                  : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground active:bg-white/[0.06]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-0 h-0.5 w-7 rounded-full bg-gradient-to-r from-blue-400 to-cyan-300 transition-opacity",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
              <span className="relative">
                <Icon
                  className={cn(
                    "size-5 transition-transform duration-200 group-active:scale-90",
                    active && "text-cyan-300",
                  )}
                />
                {isWalletTab && connection.isConnected ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -top-0.5 -right-1.5 size-2 rounded-full ring-2 ring-[#060b16]",
                      walletSupported ? "bg-emerald-400" : "bg-red-400",
                    )}
                  />
                ) : null}
              </span>
              <span className="max-w-full truncate leading-none">{tab.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
