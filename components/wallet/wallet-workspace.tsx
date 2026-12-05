"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileWarning,
  LogOut,
  ShieldCheck,
  TriangleAlert,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  useConnection,
  useConnect,
  useConnectors,
  useDisconnect,
  useSwitchChain,
} from "wagmi";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { selectVisibleConnectors } from "@/lib/wallet/connectors";
import { AEGISFLOW_CONTRACT } from "@/lib/wallet/contracts";
import { getWalletErrorMessage } from "@/lib/wallet/errors";
import { isSupportedMonadChain, MONAD_TESTNET, monadTestnet } from "@/lib/wallet/monad";
import { truncateAddress } from "@/lib/wallet/format";
import { cn } from "@/lib/utils";

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <dt className="shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium break-words">{children}</dd>
    </div>
  );
}

export function WalletWorkspace() {
  const connection = useConnection();
  const connectors = useConnectors();
  const connect = useConnect();
  const disconnect = useDisconnect();
  const switchChain = useSwitchChain();
  const [copied, setCopied] = useState(false);

  const {
    address,
    chain,
    chainId,
    connector,
    isConnected,
    isConnecting,
    isReconnecting,
  } = connection;

  const supported = isSupportedMonadChain(chainId);
  const busy = isConnecting || isReconnecting;
  const networkLabel = chain?.name
    ? chain.name
    : chainId
      ? `Bilinmeyen ağ · Chain ID ${chainId}`
      : isConnected
        ? "Ağ bilgisi alınamadı"
        : "Bağlı değil";
  const connectError = getWalletErrorMessage(connect.error, "connect");
  const switchError = getWalletErrorMessage(switchChain.error, "switch");
  const visibleConnectors = selectVisibleConnectors(connectors);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyAddress() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold tracking-tight">
              Cüzdan ve Ağ
            </h2>
            <Badge
              variant="outline"
              className="border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
            >
              Wallet hazır
            </Badge>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Monad Testnet cüzdan bağlantısını yönetin. Bu sürüm yalnızca adres
            ve ağ bilgisini okur; işlem imzalamaz ve demo risk hesaplamalarını
            zincir verisiyle değiştirmez.
          </p>
        </div>
        <p className="shrink-0 text-xs text-muted-foreground">
          Hedef ağ: <span className="font-medium text-foreground">Monad Testnet</span>
          {" · "}Chain ID {MONAD_TESTNET.chainId}
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300 ring-1 ring-blue-400/20">
                  <Wallet className="size-4" />
                </span>
                <div className="space-y-1">
                  <CardTitle>Cüzdan Bağlantısı</CardTitle>
                  <CardDescription>
                    Injected tarayıcı cüzdanıyla güvenli bağlantı
                  </CardDescription>
                </div>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "shrink-0",
                  isConnected && supported
                    ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
                    : isConnected
                      ? "border-red-400/25 bg-red-400/5 text-red-300"
                      : "border-white/[0.08] bg-white/[0.03] text-muted-foreground",
                )}
                aria-live="polite"
              >
                {busy
                  ? "Bağlanıyor"
                  : isConnected
                    ? "Bağlı"
                    : "Bağlı değil"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {isConnected && address ? (
              <>
                <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Bağlı adres
                  </p>
                  <div className="mt-2 flex items-start gap-2">
                    <p className="min-w-0 flex-1 font-mono text-sm break-all text-foreground">
                      {address}
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      onClick={copyAddress}
                      aria-label="Cüzdan adresini kopyala"
                      title={copied ? "Kopyalandı" : "Adresi kopyala"}
                    >
                      {copied ? (
                        <Check className="size-4 text-emerald-300" />
                      ) : (
                        <Copy className="size-4" />
                      )}
                    </Button>
                  </div>
                  <p className="mt-2 text-[11px] text-muted-foreground">
                    Kısa görünüm:{" "}
                    <span className="font-mono text-foreground">
                      {truncateAddress(address)}
                    </span>
                    {connector?.name ? ` · ${connector.name}` : ""}
                  </p>
                  {copied ? (
                    <p className="mt-1 text-[11px] text-emerald-300" role="status">
                      Adres kopyalandı.
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => disconnect.mutate(undefined)}
                    disabled={disconnect.isPending}
                  >
                    <LogOut className="size-4" />
                    {disconnect.isPending ? "Kesiliyor…" : "Bağlantıyı Kes"}
                  </Button>
                  <Button asChild variant="ghost">
                    <Link href="/">Ana Ekrana Dön</Link>
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-xl border border-dashed border-white/[0.08] bg-white/[0.02] p-4 text-sm leading-relaxed text-muted-foreground">
                  {busy
                    ? "Cüzdan bağlantısı kuruluyor. Cüzdan uygulamanızda isteği onaylayın."
                    : "Cüzdan bağlı değil. Bağlantı yalnızca hesap adresinizi ve ağ bilgisini okur; imza veya işlem izni istemez."}
                </div>

                <div className="space-y-2">
                  {visibleConnectors.length > 0 ? (
                    visibleConnectors.map((item) => (
                      <Button
                        key={item.uid}
                        type="button"
                        className="w-full justify-start gap-2"
                        onClick={() => connect.mutate({ connector: item })}
                        disabled={connect.isPending || busy}
                      >
                        <Wallet className="size-4" />
                        {connect.isPending
                          ? "Bağlanıyor…"
                          : `${item.name} ile Bağlan`}
                      </Button>
                    ))
                  ) : (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      Tarayıcı cüzdanı algılanamadı. MetaMask, Rabby veya
                      uyumlu bir injected cüzdan kurup sayfayı yenileyin.
                    </p>
                  )}
                </div>

                {connectError ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-sm leading-relaxed text-red-200"
                  >
                    {connectError}
                  </div>
                ) : null}

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Bu adım yalnızca hesap erişimi ister; token onayı, imza veya
                  işlem izni istemez.
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle>Ağ Durumu</CardTitle>
                <CardDescription>
                  Bağlı cüzdan ağının Monad Testnet ile doğrulaması
                </CardDescription>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "shrink-0",
                  isConnected && supported
                    ? "border-emerald-400/20 bg-emerald-400/5 text-emerald-300"
                    : isConnected
                      ? "border-red-400/25 bg-red-400/5 text-red-300"
                      : "border-blue-400/20 bg-blue-400/5 text-blue-300",
                )}
              >
                {isConnected
                  ? supported
                    ? "Destekleniyor"
                    : "Desteklenmiyor"
                  : "Hedef ağ"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <dt className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Cüzdan Ağı
                </dt>
                <dd className="mt-1 truncate text-sm font-medium" title={networkLabel}>
                  {networkLabel}
                </dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <dt className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Chain ID
                </dt>
                <dd className="mt-1 font-mono text-sm font-medium">
                  {chainId ?? "—"}
                </dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <dt className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Hedef Ağ
                </dt>
                <dd className="mt-1 text-sm font-medium">{MONAD_TESTNET.name}</dd>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <dt className="text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Para Birimi
                </dt>
                <dd className="mt-1 text-sm font-medium">{MONAD_TESTNET.currency}</dd>
              </div>
            </dl>

            {isConnected && !supported ? (
              <div
                role="alert"
                className="space-y-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4"
              >
                <div className="flex items-start gap-2.5">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-red-300" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-red-100">
                      Desteklenmeyen ağ
                    </p>
                    <p className="text-xs leading-relaxed text-red-200/80">
                      Cüzdan şu anda{" "}
                      <span className="font-medium text-red-100">
                        {networkLabel}
                      </span>{" "}
                      üzerinde. AegisFlow Lite yalnızca Monad Testnet ile
                      çalışmak üzere yapılandırılmıştır.
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  className="w-full justify-start gap-2 sm:w-auto"
                  onClick={() =>
                    switchChain.mutate({ chainId: monadTestnet.id })
                  }
                  disabled={switchChain.isPending}
                >
                  <Wallet className="size-4" />
                  {switchChain.isPending
                    ? "Ağ değiştiriliyor…"
                    : "Monad Testnet'e Geç"}
                </Button>

                {switchError ? (
                  <p className="text-xs leading-relaxed text-red-200">
                    {switchError}
                  </p>
                ) : null}

                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  Cüzdanınız otomatik geçişi desteklemezse aşağıdaki ağ bilgilerini
                  manuel ekleyin.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-400/15 bg-emerald-400/5 p-3 text-xs leading-relaxed text-emerald-100/90">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                {isConnected
                  ? "Cüzdan desteklenen ağda: Monad Testnet."
                  : "Cüzdan bağlandığında ağ doğrulaması yapılacak. Desteklenmeyen bir ağdaysanız geçiş seçeneği burada gösterilecek."}
              </div>
            )}

            <div className="space-y-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Ağ yapılandırması
              </p>
              <dl className="space-y-2.5">
                <DetailRow label="Network">{MONAD_TESTNET.name}</DetailRow>
                <DetailRow label="Chain ID">
                  <span className="font-mono">{MONAD_TESTNET.chainId}</span>
                </DetailRow>
                <DetailRow label="Currency">{MONAD_TESTNET.currency}</DetailRow>
                <DetailRow label="RPC">
                  <span className="font-mono text-xs break-all sm:text-sm">
                    {MONAD_TESTNET.rpcUrl}
                  </span>
                </DetailRow>
                <DetailRow label="Explorer">
                  <a
                    href={MONAD_TESTNET.explorerUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-blue-300 transition-colors hover:text-blue-200"
                  >
                    MonadVision
                    <ExternalLink className="size-3" />
                  </a>
                </DetailRow>
              </dl>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border-amber-400/20">
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/20">
                  <FileWarning className="size-4" />
                </span>
                <div className="space-y-1">
                  <CardTitle>Akıllı Sözleşme Durumu</CardTitle>
                  <CardDescription>
                    AegisFlow kontrat entegrasyon durumu
                  </CardDescription>
                </div>
              </div>
              <Badge
                variant="outline"
                className="shrink-0 border-amber-400/25 bg-amber-400/5 text-amber-300"
              >
                Deploy edilmedi
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-foreground">
                {AEGISFLOW_CONTRACT.label}.
              </span>{" "}
              AegisFlow Lite kontratı Monad Testnet üzerinde henüz
              yayınlanmadı. Bu nedenle gerçek pozisyon okuma, teminat/borç
              senkronizasyonu veya işlem imzalama kapalıdır.
            </p>
            <div className="space-y-2 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Kontrat adresi</span>
                <span className="font-medium">Tanımlı değil</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Durum</span>
                <span className="font-medium">Deploy bekleniyor</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Ağ</span>
                <span className="font-medium">{AEGISFLOW_CONTRACT.network}</span>
              </div>
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Risk hesaplama motoru demo portföyüyle çalışmaya devam eder;
              cüzdan bağlantısı bu hesaplamaları değiştirmez.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-white/[0.06]">
            <div className="flex items-start gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20">
                <ShieldCheck className="size-4" />
              </span>
              <div className="space-y-1">
                <CardTitle>İzin Politikası ve Mimari</CardTitle>
                <CardDescription>
                  Bu bağlantıdan istenen ve istenmeyen izinler
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <span>Yalnızca hesap adresi okunur.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-300" />
                <span>Ağ bilgisi doğrulanır.</span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 size-4 shrink-0 text-red-300" />
                <span>
                  İmza, işlem gönderimi, token approval veya ek izin istenmez.
                </span>
              </li>
            </ul>
            <p className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-[11px] leading-relaxed text-muted-foreground">
              Risk hesaplama motoru cüzdan ve API katmanlarından bağımsızdır.
              Cüzdan bağlantısı yalnızca kimlik ve ağ doğrulaması yapar; demo
              metrikler hâlen engine fonksiyonlarından üretilir ve zincir
              verisi kullanılmaz.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
