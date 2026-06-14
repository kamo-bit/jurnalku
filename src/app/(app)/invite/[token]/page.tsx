import { redirect } from "next/navigation";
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
                    title="Undangan Tidak Valid" 
                    description="Link undangan ini mungkin salah, sudah kedaluwarsa, atau sudah pernah digunakan."
                />
            </div>
        );
    }

    const { inviterName, inviterId } = tokenRes.data as { inviterName: string, inviterId: string };

    // Check if the user is trying to invite themselves
    if (inviterId === session.user.id) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] px-4">
                <EmptyState 
                    title="Ini undangan Anda sendiri" 
                    description="Anda tidak bisa menerima undangan yang Anda buat sendiri."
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
