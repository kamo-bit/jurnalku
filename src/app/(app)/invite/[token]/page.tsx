import { redirect } from "next/navigation";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/auth/helpers";
import { getInviteTokenDetailsAction } from "@/app/actions/friendship";
import { InviteDecision } from "@/components/friends/InviteDecision";
import { EmptyState } from "@/components/shared/EmptyState";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const session = await getCurrentUser();

    if (!session || !session.user) {
        // Redirect to login if not authenticated, with callbackUrl back to this invite
        redirect(`/login?callbackUrl=${encodeURIComponent(`/invite/${token}`)}`);
    }

    const tokenRes = await getInviteTokenDetailsAction(token);

    if (!tokenRes.ok || !tokenRes.data) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <EmptyState
                    title="Undangannya nggak berlaku"
                    description="Linknya mungkin salah, sudah dipakai, atau waktunya habis. Minta link baru ke temanmu, ya."
                />
            </div>
        );
    }

    const { inviterName, inviterId, wrongAccount, needsVerification } = tokenRes.data;

    if (wrongAccount) return <EmptyState title="Undangan ini buat akun lain" description="Masuk pakai email yang diundang, ya. Akun ini belum bisa terima undangannya." action={<Link href="/settings" className={buttonVariants({ variant: "outline" })}>Cek akunmu</Link>} />;
    if (needsVerification && inviterId !== session.user.id) return <EmptyState title="Verifikasi email dulu, ya" description="Pastikan dulu email akun ini memang milikmu, biar kamu bisa terima undangannya." action={<Link href={"/verify-email?callbackUrl=" + encodeURIComponent("/invite/" + token)} className={buttonVariants()}>Verifikasi email</Link>} />;

    // Check if the user is trying to invite themselves
    if (inviterId === session.user.id) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <EmptyState
                    title="Ini undanganmu sendiri"
                    description="Kamu nggak bisa terima undangan sendiri. Kirim link ini ke temanmu, ya."
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8">
            <InviteDecision
                token={token}
                inviterName={inviterName || "Seseorang"}
                inviterId={inviterId}
            />
        </div>
    );
}
