import { defineChain } from "viem";

/**
 * Monad Testnet network configuration.
 *
 * Source: https://docs.monad.xyz/developer-essentials/testnet
 * Values verified against the official Monad docs:
 * - Chain ID: 10143
 * - Currency: MON
 * - RPC: https://testnet-rpc.monad.xyz
 * - Explorer: https://testnet.monadvision.com
 */
export const MONAD_TESTNET = {
  chainId: 10143,
  name: "Monad Testnet",
  currency: "MON",
  rpcUrl: "https://testnet-rpc.monad.xyz",
  webSocketUrl: "wss://testnet-rpc.monad.xyz",
  explorerUrl: "https://testnet.monadvision.com",
} as const;

export const monadTestnet = defineChain({
  id: MONAD_TESTNET.chainId,
  name: MONAD_TESTNET.name,
  nativeCurrency: {
    name: "MON",
    symbol: MONAD_TESTNET.currency,
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [MONAD_TESTNET.rpcUrl],
      webSocket: [MONAD_TESTNET.webSocketUrl],
    },
  },
  blockExplorers: {
    default: {
      name: "MonadVision",
      url: MONAD_TESTNET.explorerUrl,
    },
  },
  testnet: true,
});

export function isSupportedMonadChain(
  chainId: number | undefined,
): boolean {
  return chainId === monadTestnet.id;
}
