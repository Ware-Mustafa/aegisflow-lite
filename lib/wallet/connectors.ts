export type ConnectorLike = {
  id: string;
  rdns?: string | readonly string[] | undefined;
};

/**
 * When EIP-6963 discovery provides named wallet connectors, the generic
 * injected fallback would duplicate the same wallet (e.g. both
 * "Injected" and "MetaMask"). Prefer the named connectors in that case.
 */
export function selectVisibleConnectors<T extends ConnectorLike>(
  connectors: readonly T[],
): T[] {
  const hasDiscovered = connectors.some((connector) =>
    Boolean(connector.rdns),
  );

  if (!hasDiscovered) return [...connectors];

  return connectors.filter((connector) => connector.id !== "injected");
}
