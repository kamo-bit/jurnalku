"use server";

import { requireUser } from "@/lib/auth/helpers";
import { Resend } from "resend";
import { 
    createInviteToken, getValidInviteToken, markTokenUsed, upsertFriendship, 
    removeFriendship, cancelInviteByToken, getFriendsList, getPendingInvitesTokens, getInviteTokenDetails 
} from "@/lib/db/queries/friends";
import { 
    CreateInviteLinkInput, SendInviteEmailInput, AcceptInviteInput, 
    RejectInviteInput, RemoveFriendInput, CancelInviteInput 
} from "@/lib/contracts/friendship";
import { ActionResponse } from "@/lib/contracts/journal";

const resend = new Resend(process.env.RESEND_API_KEY || 'dummy_api_key');

export async function createInviteLinkAction(input: CreateInviteLinkInput): Promise<ActionResponse<{ token: string; url: string }>> {
    try {
        const user = await requireUser();
        const token = await createInviteToken(user.id, input.email);
        
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const url = `${appUrl}/invite/${token}`;
        
        return { ok: true, data: { token, url } };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to create invite link" };
    }
}

export async function sendInviteEmailAction(input: SendInviteEmailInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        if (!input.email) return { ok: false, error: "Email is required" };

        const token = await createInviteToken(user.id, input.email);
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
        const url = `${appUrl}/invite/${token}`;

        await resend.emails.send({
            from: 'onboarding@resend.dev',
            to: input.email,
            subject: `${user.name || 'Someone'} invited you to Jurnalku`,
            html: `<p>You have been invited to read a journal on Jurnalku.</p><p><a href="${url}">Click here to accept the invitation</a>.</p>`
        });

        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to send invite email" };
    }
}

export async function acceptInviteAction(input: AcceptInviteInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        const tokenRecord = await getValidInviteToken(input.token);
        
        if (!tokenRecord) {
            return { ok: false, error: "Token is invalid, expired, or has already been used" };
        }
        if (tokenRecord.inviterId === user.id) {
            return { ok: false, error: "You cannot accept your own invite" };
        }

        await upsertFriendship(tokenRecord.inviterId, user.id, "ACCEPTED");
        await markTokenUsed(tokenRecord.id);

        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to accept invite" };
    }
}

export async function rejectInviteAction(input: RejectInviteInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        const tokenRecord = await getValidInviteToken(input.token);
        
        if (!tokenRecord) {
            return { ok: false, error: "Token is invalid, expired, or has already been used" };
        }

        await upsertFriendship(tokenRecord.inviterId, user.id, "REJECTED");
        await markTokenUsed(tokenRecord.id);

        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to reject invite" };
    }
}

export async function removeFriendAction(input: RemoveFriendInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        await removeFriendship(user.id, input.friendshipId);
        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to remove friend" };
    }
}

export async function cancelInviteAction(input: CancelInviteInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        if (input.tokenId) {
            await cancelInviteByToken(user.id, input.tokenId);
        } else if (input.friendshipId) {
            await removeFriendship(user.id, input.friendshipId);
        } else {
            return { ok: false, error: "Must provide tokenId or friendshipId" };
        }
        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to cancel invite" };
    }
}

export async function getMyFriends(): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const friends = await getFriendsList(user.id);
        return { ok: true, data: friends };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to get friends" };
    }
}

export async function getPendingInvites(): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const pending = await getPendingInvitesTokens(user.id);
        return { ok: true, data: pending };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to get pending invites" };
    }
}

export async function getInviteTokenDetailsAction(token: string): Promise<ActionResponse<unknown>> {
    try {
        const details = await getInviteTokenDetails(token);
        if (!details) return { ok: false, error: "Invalid or expired token" };
        return { ok: true, data: details };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to get token details" };
    }
}
