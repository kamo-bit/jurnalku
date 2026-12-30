import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getInviteTokenDetailsAction } from "@/app/actions/friendship";
import { InviteDecision } from "@/components/friends/InviteDecision";
import { getCurrentUser } from "@/lib/auth/helpers";

export const metadata: Metadata = { title: "Undangan" };

function Message({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
    return <div className="ringkas">
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="tombolan">{children}<Link href="/dashboard" className={children ? "tombol" : "tombol utama"}>Buka jurnalmu</Link></div>
    </div>;
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const session = await getCurrentUser();
    if (!session?.user) redirect(`/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`);

    const invite = await getInviteTokenDetailsAction(token);
    if (!invite.ok || !invite.data) return <Message title="Undangannya nggak berlaku" text="Linknya mungkin salah, sudah dipakai, atau waktunya habis. Minta link baru ke temanmu, ya." />;

    const { inviterName, inviterId, wrongAccount, needsVerification } = invite.data;
    if (wrongAccount) return <Message title="Undangan ini buat akun lain" text="Undangannya dikirim ke email yang berbeda dari akun ini. Keluar dulu lewat Pengaturan, lalu masuk pakai email yang diundang.">
        <Link href="/settings" className="tombol utama">Ke Pengaturan</Link>
    </Message>;
    if (inviterId === session.user.id) return <Message title="Ini undanganmu sendiri" text="Kirim link ini ke teman yang mau kamu ajak baca." />;
    if (needsVerification) return <Message title="Verifikasi email dulu, ya" text="Pastikan dulu email akun ini memang milikmu. Setelah itu undangannya bisa kamu terima.">
        <Link href={"/verify-email?callbackUrl=" + encodeURIComponent("/invite/" + token)} className="tombol utama">Verifikasi email</Link>
    </Message>;

    return <InviteDecision token={token} inviterName={inviterName || "Temanmu"} inviterId={inviterId} />;
}
