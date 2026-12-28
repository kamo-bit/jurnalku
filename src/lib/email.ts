import "server-only";
import { Resend } from "resend";
import { UserFacingError } from "./errors";

export function appUrl(path: string): string {
  return new URL(path, process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").toString();
}

export async function sendEmail(message: { to: string; subject: string; text: string }) {
  // Local integration tests capture mail outside the repository; never enable in production.
  if (process.env.EMAIL_TRANSPORT === "file" && process.env.NODE_ENV !== "production") {
    const { mkdir, writeFile } = await import("node:fs/promises");
    const { join, isAbsolute } = await import("node:path");
    const directory = process.env.EMAIL_CAPTURE_DIR;
    if (!directory || !isAbsolute(directory)) throw new Error("EMAIL_CAPTURE_DIR must be absolute");
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, `${Date.now()}-${crypto.randomUUID()}.json`), JSON.stringify(message), { mode: 0o600 });
    return;
  }
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    throw new UserFacingError("Pengiriman email belum tersedia. Coba lagi nanti, ya.");
  }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.EMAIL_FROM, ...message });
  if (error) throw new UserFacingError("Email belum terkirim. Coba lagi, ya.");
}
