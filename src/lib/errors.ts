export type ErrorCode = "CONFLICT" | "NOT_FOUND" | "SIGNED_OUT";

export class UserFacingError extends Error {
  constructor(message: string, readonly code?: ErrorCode) { super(message); }
}

export function publicError(error: unknown): string {
  return error instanceof UserFacingError ? error.message : "Belum berhasil. Coba lagi, ya.";
}
