import "server-only";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { sql } from "drizzle-orm";
import { sendEmail } from "../email";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db";
import * as schema from "../db/schema";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "sqlite",
        schema: {
            ...schema
        }
    }),
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        revokeSessionsOnPasswordReset: true,
        sendResetPassword: async ({ user, url }) => {
            await sendEmail({ to: user.email, subject: "Atur ulang kata sandi Jurnalku", text: `Mau ganti kata sandi? Buka link ini, ya: ${url}\n\nKalau bukan kamu yang minta ganti kata sandi, abaikan email ini, ya.` });
        },
    },
    emailVerification: {
        sendVerificationEmail: async ({ user, url }) => {
            await sendEmail({ to: user.email, subject: "Verifikasi email Jurnalku", text: `Verifikasi email dulu, yuk, biar bisa terima undangan jurnal: ${url}\n\nKalau bukan kamu yang minta email ini, abaikan aja, ya.` });
        },
    },
    user: {
        deleteUser: {
            enabled: true,
            beforeDelete: async () => {
                const trigger = await db.get(sql`SELECT name FROM sqlite_master WHERE type = 'trigger' AND name = 'jurnalku_delete_user_data'`);
                if (!trigger) throw new APIError("INTERNAL_SERVER_ERROR", { message: "Hapus akun belum tersedia. Hubungi pengelola Jurnalku, ya." });
            },
        },
    },
});
