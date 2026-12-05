import { describe, expect, it } from "vitest";

import { selectVisibleConnectors } from "@/lib/wallet/connectors";
import { AEGISFLOW_CONTRACT } from "@/lib/wallet/contracts";
import { getWalletErrorMessage, isUserRejectedWalletError } from "@/lib/wallet/errors";
import { truncateAddress } from "@/lib/wallet/format";
import { isSupportedMonadChain, MONAD_TESTNET, monadTestnet } from "@/lib/wallet/monad";

describe("Monad Testnet configuration", () => {
  it("uses the official network values from Monad docs", () => {
    expect(MONAD_TESTNET).toMatchObject({
      chainId: 10143,
      name: "Monad Testnet",
      currency: "MON",
      rpcUrl: "https://testnet-rpc.monad.xyz",
      explorerUrl: "https://testnet.monadvision.com",
    });
    expect(monadTestnet.id).toBe(10143);
    expect(monadTestnet.name).toBe("Monad Testnet");
    expect(monadTestnet.nativeCurrency.symbol).toBe("MON");
    expect(monadTestnet.rpcUrls.default.http).toContain(
      "https://testnet-rpc.monad.xyz",
    );
    expect(monadTestnet.blockExplorers?.default.url).toBe(
      "https://testnet.monadvision.com",
    );
  });

  it("only treats Monad Testnet as supported", () => {
    expect(isSupportedMonadChain(10143)).toBe(true);
    expect(isSupportedMonadChain(143)).toBe(false);
    expect(isSupportedMonadChain(1)).toBe(false);
    expect(isSupportedMonadChain(undefined)).toBe(false);
  });
});

describe("contract deployment status", () => {
  it("does not invent a contract address", () => {
    expect(AEGISFLOW_CONTRACT.status).toBe("not-deployed");
    expect(AEGISFLOW_CONTRACT.address).toBeNull();
  });
});

describe("truncateAddress", () => {
  it("shortens long addresses", () => {
    expect(
      truncateAddress("0x1234567890abcdef1234567890abcdef12345678"),
    ).toBe("0x1234…5678");
  });

  it("keeps short values unchanged", () => {
    expect(truncateAddress("0x1234")).toBe("0x1234");
  });
});

describe("selectVisibleConnectors", () => {
  it("hides the generic fallback when named EIP-6963 wallets exist", () => {
    const visible = selectVisibleConnectors([
      { id: "injected" },
      { id: "io.metamask", rdns: "io.metamask" },
    ]);

    expect(visible.map((c) => c.id)).toEqual(["io.metamask"]);
  });

  it("keeps the generic fallback when no named wallet is discovered", () => {
    const visible = selectVisibleConnectors([{ id: "injected" }]);

    expect(visible.map((c) => c.id)).toEqual(["injected"]);
  });
});

describe("wallet error messages", () => {
  it("maps user rejection (4001) for connection attempts", () => {
    const error = Object.assign(new Error("User rejected the request."), {
      code: 4001,
    });

    expect(isUserRejectedWalletError(error)).toBe(true);
    expect(getWalletErrorMessage(error, "connect")).toContain("reddedildi");
  });

  it("maps user rejection for network switching", () => {
    const error = Object.assign(new Error("User denied"), { code: 4001 });

    expect(getWalletErrorMessage(error, "switch")).toContain("reddedildi");
  });

  it("reads nested provider error codes", () => {
    const error = {
      message: "Provider error",
      cause: Object.assign(new Error("Unknown chain"), { code: 4902 }),
    };

    expect(getWalletErrorMessage(error, "switch")).toContain("tanımlı değil");
  });

  it("returns null when there is no error", () => {
    expect(getWalletErrorMessage(null, "connect")).toBeNull();
    expect(getWalletErrorMessage(undefined, "switch")).toBeNull();
  });
});
