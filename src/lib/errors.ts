export class UserFacingError extends Error {}

export function publicError(error: unknown): string {
  return error instanceof UserFacingError ? error.message : "Belum berhasil. Coba lagi, ya.";
}
