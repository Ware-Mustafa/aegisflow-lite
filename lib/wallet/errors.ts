export type WalletAction = "connect" | "switch" | "disconnect";

type ErrorRecord = {
  code?: unknown;
  message?: unknown;
  shortMessage?: unknown;
  name?: unknown;
  cause?: unknown;
};

function isRecord(value: unknown): value is ErrorRecord {
  return typeof value === "object" && value !== null;
}

function readText(error: unknown, depth = 0): string {
  if (depth > 3 || !isRecord(error)) return "";

  const parts = [error.message, error.shortMessage, error.name]
    .filter((value): value is string => typeof value === "string")
    .join(" ");

  return parts || readText(error.cause, depth + 1);
}

function readCode(error: unknown, depth = 0): number | undefined {
  if (depth > 3 || !isRecord(error)) return undefined;
  if (typeof error.code === "number" && Number.isFinite(error.code)) {
    return error.code;
  }
  return readCode(error.cause, depth + 1);
}

export function isUserRejectedWalletError(error: unknown): boolean {
  if (readCode(error) === 4001) return true;

  const message = readText(error).toLocaleLowerCase("en-US");
  return (
    message.includes("user rejected") ||
    message.includes("user denied") ||
    message.includes("rejected the request") ||
    message.includes("request rejected")
  );
}

/**
 * Converts wallet/provider failures into short, actionable Turkish messages.
 * Raw provider errors are intentionally not rendered in the UI.
 */
export function getWalletErrorMessage(
  error: unknown,
  action: WalletAction,
): string | null {
  if (!error) return null;

  const code = readCode(error);

  if (isUserRejectedWalletError(error)) {
    if (action === "connect") {
      return "Cüzdan bağlantı isteği reddedildi. İzin verdiğinizde tekrar deneyebilirsiniz.";
    }
    if (action === "switch") {
      return "Ağ değiştirme isteği reddedildi. Monad Testnet'e geçmek için tekrar deneyin.";
    }
    return "Cüzdan isteği reddedildi. Lütfen tekrar deneyin.";
  }

  if (code === -32002) {
    return "Cüzdan isteği zaten bekliyor. Cüzdan uygulamanızı kontrol edin.";
  }

  if (action === "switch" && code === 4902) {
    return "Monad Testnet cüzdanınızda tanımlı değil. Aşağıdaki ağ bilgilerini cüzdanınıza manuel ekleyin.";
  }

  const message = readText(error).toLocaleLowerCase("en-US");
  if (
    message.includes("provider not found") ||
    message.includes("no provider") ||
    message.includes("window.ethereum")
  ) {
    return "Tarayıcı cüzdanı bulunamadı. MetaMask, Rabby veya uyumlu bir injected cüzdan kurup sayfayı yenileyin.";
  }

  if (message.includes("switchchainnotsupported") || message.includes("switch chain not supported")) {
    return "Cüzdanınız programatik ağ değiştirme işlemini desteklemiyor. Monad Testnet'i cüzdanınızdan manuel seçin.";
  }

  if (action === "connect") {
    return "Cüzdan bağlantısı kurulamadı. Tarayıcı cüzdanınızın açık ve kullanılabilir olduğundan emin olun.";
  }
  if (action === "switch") {
    return "Ağ değiştirilemedi. Cüzdanınızdan Monad Testnet'i manuel olarak seçin.";
  }
  return "Cüzdan bağlantısı kesilemedi. Sayfayı yenileyip tekrar deneyin.";
}
