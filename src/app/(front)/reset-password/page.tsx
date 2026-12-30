import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Kata sandi baru" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
    const params = await searchParams;
    return <ResetPasswordForm token={typeof params.token === "string" ? params.token : undefined} invalid={!!params.error} />;
}
