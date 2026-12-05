import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";

import { monadTestnet } from "@/lib/wallet/monad";

/**
 * Wallet configuration for the hackathon demo.
 *
 * Only an injected browser wallet is used. No signing, transaction or
 * additional capability is requested during connection. WalletConnect and
 * other connectors are intentionally not added at this stage.
 */
export function getWalletConfig() {
  return createConfig({
    chains: [monadTestnet],
    connectors: [injected({ shimDisconnect: true })],
    ssr: true,
    transports: {
      [monadTestnet.id]: http(monadTestnet.rpcUrls.default.http[0]),
    },
  });
}
