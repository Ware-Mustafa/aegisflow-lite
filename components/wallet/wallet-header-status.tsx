"use client";

import Link from "next/link";
import { TriangleAlert, Wallet } from "lucide-react";
import { useConnection } from "wagmi";

import { Badge } from "@/components/ui/badge";
import { truncateAddress } from "@/lib/wallet/format";
import { isSupportedMonadChain, MONAD_TESTNET } from "@/lib/wallet/monad";
import { cn } from "@/lib/utils";

const compactLinkClass =
  "relative flex size-10 shrink-0 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-muted-foreground transition-colors hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:outline-none lg:hidden";

export function WalletHeaderStatus() {
  const { address, chainId, isConnected, isConnecting, isReconnecting } =
    useConnection();
  const supported = isSupportedMonadChain(chainId);

  if (isConnecting || isReconnecting) {
    return (
      <>
        <span
          className={cn(compactLinkClass, "animate-pulse")}
          aria-label="Cüzdan bağlanıyor"
          role="status"
        >
          <Wallet className="size-4" />
        </span>
        <Badge
          variant="outline"
          className="hidden border-white/[0.08] bg-white/[0.03] text-muted-foreground lg:inline-flex"
          aria-live="polite"
        >
          <Wallet className="size-3" />
          Cüzdan bağlanıyor…
        </Badge>
      </>
    );
  }

  if (!isConnected || !address) {
    return (
      <>
        <Link
          href="/wallet"
          className={compactLinkClass}
          aria-label="Cüzdan sayfasını aç"
          title="Cüzdan bağlı değil"
        >
          <Wallet className="size-4" />
        </Link>
        <Badge
          asChild
          variant="outline"
          className="hidden border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06] focus-visible:border-ring lg:inline-flex"
        >
          <Link href="/wallet" aria-label="Cüzdan sayfasını aç">
            <Wallet className="size-3" />
            Cüzdan bağlı değil
          </Link>
        </Badge>
      </>
    );
  }

  if (!supported) {
    return (
      <>
        <Link
          href="/wallet"
          className={cn(
            compactLinkClass,
            "border-red-400/25 bg-red-400/10 text-red-300 hover:bg-red-400/15",
          )}
          aria-label="Desteklenmeyen ağ uyarısını aç"
          title="Desteklenmeyen ağ"
        >
          <TriangleAlert className="size-4" />
        </Link>
        <Badge
          asChild
          variant="outline"
          className="hidden border-red-400/25 bg-red-400/5 text-red-300 hover:bg-red-400/10 focus-visible:border-ring lg:inline-flex"
          title="Desteklenmeyen ağda bağlısınız"
        >
          <Link href="/wallet" aria-label="Desteklenmeyen ağ uyarısını aç">
            <TriangleAlert className="size-3" />
            Desteklenmeyen ağ
            <span className="font-mono text-[10px] opacity-80">
              {truncateAddress(address)}
            </span>
          </Link>
        </Badge>
      </>
    );
  }

  return (
    <>
      <Link
        href="/wallet"
        className={cn(
          compactLinkClass,
          "border-emerald-400/25 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/15",
        )}
        aria-label="Bağlı cüzdanı aç"
        title={address}
      >
        <Wallet className="size-4" />
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 size-2 rounded-full bg-emerald-400 ring-2 ring-[#060b16]"
        />
      </Link>
      <Badge
        asChild
        variant="outline"
        className={cn(
          "hidden border-emerald-400/20 bg-emerald-400/5 text-emerald-300",
          "hover:bg-emerald-400/10 focus-visible:border-ring lg:inline-flex",
        )}
        title={address}
      >
        <Link href="/wallet" aria-label="Bağlı cüzdanı aç">
          <span className="size-1.5 rounded-full bg-emerald-400" />
          <span className="font-mono text-[11px]">
            {truncateAddress(address)}
          </span>
          <span className="opacity-60">·</span>
          {MONAD_TESTNET.name}
        </Link>
      </Badge>
    </>
  );
}
