import { config } from "dotenv";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

config({ path: ".env" });
async function main() {
  const client = createClient({ url: process.env.TURSO_DATABASE_URL || "file:local.db", authToken: process.env.TURSO_AUTH_TOKEN });
  try {
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    console.log("Migrasi database selesai.");
  } finally { client.close(); }
}
main().catch(() => { console.error("Migrasi gagal. Periksa konfigurasi database dan kompatibilitas skema."); process.exitCode = 1; });
