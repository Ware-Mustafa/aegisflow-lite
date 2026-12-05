"use client";

import Link from "next/link";
import { LogOut, TriangleAlert, Wallet } from "lucide-react";
import {
  useConnection,
  useConnect,
  useConnectors,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { selectVisibleConnectors } from "@/lib/wallet/connectors";
import { getWalletErrorMessage } from "@/lib/wallet/errors";
import { truncateAddress } from "@/lib/wallet/format";
import { isSupportedMonadChain, monadTestnet } from "@/lib/wallet/monad";
import { cn } from "@/lib/utils";

export function WalletSidebarCard() {
  const connection = useConnection();
  const connectors = useConnectors();
  const connect = useConnect();
  const disconnect = useDisconnect();
  const switchChain = useSwitchChain();

  const { address, chain, chainId, isConnected, isConnecting, isReconnecting } =
    connection;
  const supported = isSupportedMonadChain(chainId);
  const busy = isConnecting || isReconnecting || connect.isPending;
  const networkLabel = chain?.name
    ? chain.name
    : chainId
      ? `Bilinmeyen ağ · Chain ID ${chainId}`
      : isConnected
        ? "Ağ bilgisi alınamadı"
        : monadTestnet.name;
  const connectError = getWalletErrorMessage(connect.error, "connect");
  const switchError = getWalletErrorMessage(switchChain.error, "switch");
  const primaryConnector = selectVisibleConnectors(connectors)[0];

  return (
    <div className="rounded-xl border border-white/[0.07] bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_16px_35px_-20px_rgba(0,0,0,0.7)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Cüzdan
        </p>
        <Badge
          variant="outline"
          className={cn(
            "h-4 px-1.5 text-[9px]",
            isConnected && supported
              ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
              : isConnected
                ? "border-red-400/25 bg-red-400/5 text-red-300"
                : "border-white/[0.08] bg-white/[0.03] text-muted-foreground",
          )}
        >
          {busy
            ? "Bağlanıyor"
            : isConnected
              ? supported
                ? "Bağlı"
                : "Yanlış ağ"
              : "Bağlı değil"}
        </Badge>
      </div>

      {isConnected && address ? (
        <div className="mt-2.5 space-y-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={cn(
                "size-2 shrink-0 rounded-full",
                supported ? "bg-emerald-400" : "bg-red-400",
              )}
            />
            <p
              className="truncate font-mono text-xs text-foreground"
              title={address}
            >
              {truncateAddress(address, 8, 6)}
            </p>
          </div>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {networkLabel}
            {chainId ? <span className="opacity-70"> · {chainId}</span> : null}
          </p>

          {!supported ? (
            <div className="space-y-2">
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-lg border border-red-400/20 bg-red-400/5 p-2 text-[11px] leading-relaxed text-red-200"
              >
                <TriangleAlert className="mt-0.5 size-3 shrink-0" />
                Desteklenmeyen ağ. Monad Testnet ağına geçin.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 border-red-400/25 text-red-200 hover:bg-red-400/10"
                onClick={() => switchChain.mutate({ chainId: monadTestnet.id })}
                disabled={switchChain.isPending}
              >
                <Wallet className="size-3.5" />
                {switchChain.isPending
                  ? "Ağ değiştiriliyor…"
                  : "Monad Testnet'e Geç"}
              </Button>
              {switchError ? (
                <p
                  role="alert"
                  className="text-[11px] leading-relaxed text-red-300"
                >
                  {switchError}
                </p>
              ) : null}
            </div>
          ) : null}

          <div className="flex items-center gap-2 pt-0.5">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="flex-1 justify-start gap-2 text-muted-foreground"
            >
              <Link href="/wallet">
                <Wallet className="size-3.5" />
                Cüzdanı Yönet
              </Link>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => disconnect.mutate(undefined)}
              disabled={disconnect.isPending}
              aria-label="Cüzdan bağlantısını kes"
              title="Bağlantıyı kes"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            {busy
              ? "Cüzdan bağlantısı kuruluyor…"
              : "Ağ: Monad Testnet · Sözleşme: deploy edilmedi"}
          </p>

          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() =>
              primaryConnector
                ? connect.mutate({ connector: primaryConnector })
                : undefined
            }
            disabled={!primaryConnector || busy}
          >
            <Wallet className="size-4" />
            {connect.isPending ? "Bağlanıyor…" : "Cüzdan Bağla"}
          </Button>

          {connectError ? (
            <p role="alert" className="text-[11px] leading-relaxed text-red-300">
              {connectError}
            </p>
          ) : null}

          <Link
            href="/wallet"
            className="block text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            Cüzdan ve ağ detayları →
          </Link>
        </div>
      )}
    </div>
  );
}
