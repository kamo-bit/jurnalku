import type { Metadata } from "next";
import { getMyFriends, getMyReadableAuthors, getPendingInvites } from "@/app/actions/friendship";
import { FriendsSheet } from "@/components/book/sheets/FriendsSheet";
import { requireUser } from "@/lib/auth/helpers";

export const metadata: Metadata = { title: "Teman - Jurnalku" };

export default async function FriendsPage() {
    await requireUser();
    const [friends, invites, authors] = await Promise.all([getMyFriends(), getPendingInvites(), getMyReadableAuthors()]);
    if (!friends.ok || !invites.ok || !authors.ok) throw new Error("Reading the friend lists failed");
    return <FriendsSheet
        authors={authors.data}
        friends={friends.data.map(({ friendshipId, inviteeName, inviteeEmail }) => ({ friendshipId, inviteeName, inviteeEmail }))}
        invites={invites.data.map(({ id, token, inviteeEmail, expiresAt }) => ({ id, token, inviteeEmail, expiresAt }))}
    />;
}
