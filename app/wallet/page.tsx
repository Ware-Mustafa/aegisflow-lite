import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { WalletWorkspace } from "@/components/wallet/wallet-workspace";

export const metadata: Metadata = {
  title: "Cüzdan",
  description:
    "Monad Testnet cüzdan bağlantısı, ağ doğrulaması ve akıllı sözleşme entegrasyon durumu.",
};

export default function WalletPage() {
  return (
    <PageShell
      title="Cüzdan"
      description="Monad Testnet cüzdan bağlantısı ve ağ durumu"
    >
      <WalletWorkspace />
    </PageShell>
  );
}
