/**
 * AegisFlow smart contract deployment status.
 *
 * No AegisFlow contract is deployed on Monad Testnet yet. Do not add a
 * placeholder or invented address here. Update this module only after a
 * verified deployment and after the real address is documented.
 */
export const AEGISFLOW_CONTRACT = {
  status: "not-deployed",
  address: null,
  network: "Monad Testnet",
  label: "Akıllı sözleşme entegrasyonu henüz deploy edilmedi",
} as const;

export type ContractDeploymentStatus = typeof AEGISFLOW_CONTRACT.status;
