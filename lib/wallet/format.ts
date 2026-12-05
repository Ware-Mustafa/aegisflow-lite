export function truncateAddress(
  address: string,
  startLength = 6,
  endLength = 4,
): string {
  if (address.length <= startLength + endLength + 2) {
    return address;
  }

  return `${address.slice(0, startLength)}…${address.slice(-endLength)}`;
}
