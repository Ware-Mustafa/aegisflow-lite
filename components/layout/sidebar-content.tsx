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

import { WalletSidebarCard } from "@/components/wallet/wallet-sidebar-card";
import { cn } from "@/lib/utils";

type NavItem = {
  title: string;
  icon: LucideIcon;
  href: string;
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const SECTIONS: NavSection[] = [
  {
    label: "Genel",
    items: [
      {
        title: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
      },
      { title: "Cüzdan", href: "/wallet", icon: Wallet },
    ],
  },
  {
    label: "Risk Yönetimi",
    items: [
      { title: "Risk Simülatörü", href: "/simulator", icon: Activity },
      {
        title: "Strateji Optimizer",
        href: "/optimizer",
        icon: SlidersHorizontal,
      },
      { title: "İçgörüler", href: "/insights", icon: Lightbulb },
      { title: "AI Analiz", href: "/ai", icon: Sparkles },
    ],
  },
];

export function SidebarContent() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-1 flex-col overflow-hidden">
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-3 text-[10px] font-semibold tracking-[0.18em] text-muted-foreground/60 uppercase">
              {section.label}
            </p>
            <div className="mt-2 space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.title}
                  item={item}
                  active={pathname === item.href}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/[0.06] p-3">
        <WalletSidebarCard />
      </div>
    </div>
  );
}

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-all duration-200 outline-none hover:translate-x-0.5 focus-visible:ring-2 focus-visible:ring-ring/60",
        active
          ? "bg-gradient-to-r from-blue-500/20 via-cyan-400/10 to-transparent text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] ring-1 ring-blue-400/25"
          : "text-muted-foreground hover:bg-white/[0.05] hover:text-foreground",
      )}
    >
      <Icon className={cn("size-4 shrink-0", active && "text-blue-400")} />
      <span className="flex-1 font-medium">{item.title}</span>
      {active ? (
        <span className="size-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
      ) : null}
    </Link>
  );
}
