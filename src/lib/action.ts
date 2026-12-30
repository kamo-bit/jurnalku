import "server-only";
import { getCurrentUser } from "./auth/helpers";
import { publicError, UserFacingError } from "./errors";
import type { ActionResponse } from "./contracts/journal";

export async function authenticatedAction<T>(run: (user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>["user"]) => Promise<T>): Promise<ActionResponse<T>> {
  try {
    const user = await getCurrentUser();
    if (!user) throw new UserFacingError("Sesimu sudah berakhir. Masuk lagi, ya.", "SIGNED_OUT");
    return { ok: true, data: await run(user.user) };
  } catch (error) {
    return { ok: false, error: publicError(error), code: error instanceof UserFacingError ? error.code : undefined };
  }
}
