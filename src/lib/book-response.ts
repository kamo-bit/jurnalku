import "server-only";
import { getCurrentUser } from "./auth/helpers";
import { UserFacingError } from "./errors";

const headers = { "Cache-Control": "private, no-store" };

// Reads for the book go through route handlers, not Server Actions: the browser runs actions one
// at a time, so reading a year would have to wait for every autosave in front of it.
export async function bookResponse(read: (userId: string) => Promise<object>) {
  const session = await getCurrentUser();
  if (!session) return Response.json({ code: "SIGNED_OUT" }, { status: 401, headers });
  try {
    return Response.json(await read(session.user.id), { headers });
  } catch (error) {
    if (error instanceof UserFacingError) return Response.json({ error: error.message }, { status: 400, headers });
    console.error("Reading the journal failed", error);
    return Response.json({}, { status: 500, headers });
  }
}
