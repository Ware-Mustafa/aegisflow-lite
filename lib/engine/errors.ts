/**
 * Hesaplama motoruna geçersiz girdi verildiğinde fırlatılan domain hatası.
 * UI katmanı bu hatayı yakalayıp kullanıcıya gösterebilir.
 */
export class EngineValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineValidationError";
  }
}
