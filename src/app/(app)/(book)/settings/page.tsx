import type { Metadata } from "next";
import { SettingsSheet } from "@/components/book/sheets/SettingsSheet";
import { requireUser } from "@/lib/auth/helpers";

export const metadata: Metadata = { title: "Pengaturan - Jurnalku" };

export default async function SettingsPage() {
    const user = await requireUser();
    return <SettingsSheet userId={user.id} name={user.name} email={user.email} emailVerified={user.emailVerified} />;
}
