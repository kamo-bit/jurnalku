import { db } from "@/lib/db";
import { friendships, inviteTokens, user } from "@/lib/db/schema";
import { eq, and, gt, isNull } from "drizzle-orm";

export async function createInviteToken(inviterId: string, email?: string) {
    const token = crypto.randomUUID(); // Guaranteed >= 32 chars and v4 UUID
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours
    
    await db.insert(inviteTokens).values({
        id: crypto.randomUUID(),
        token,
        inviterId,
        inviteeEmail: email,
        expiresAt,
    });
    
    return token;
}

export async function getValidInviteToken(token: string) {
    return await db.query.inviteTokens.findFirst({
        where: and(
            eq(inviteTokens.token, token),
            gt(inviteTokens.expiresAt, new Date()), // not expired
            isNull(inviteTokens.usedAt) // not used
        )
    });
}

export async function getInviteTokenDetails(token: string) {
    const records = await db.select({
        tokenId: inviteTokens.id,
        inviterId: inviteTokens.inviterId,
        inviterName: user.name,
    })
    .from(inviteTokens)
    .innerJoin(user, eq(inviteTokens.inviterId, user.id))
    .where(and(
        eq(inviteTokens.token, token),
        gt(inviteTokens.expiresAt, new Date()),
        isNull(inviteTokens.usedAt)
    ));
    
    return records[0] || null;
}

export async function markTokenUsed(tokenId: string) {
    await db.update(inviteTokens)
        .set({ usedAt: new Date() })
        .where(eq(inviteTokens.id, tokenId));
}

export async function upsertFriendship(inviterId: string, inviteeId: string, status: "ACCEPTED" | "REJECTED") {
    // Unique pair constraint check
    const existing = await db.query.friendships.findFirst({
        where: and(eq(friendships.inviterId, inviterId), eq(friendships.inviteeId, inviteeId))
    });

    if (existing) {
        await db.update(friendships)
            .set({ status, updatedAt: new Date() })
            .where(eq(friendships.id, existing.id));
    } else {
        await db.insert(friendships).values({
            id: crypto.randomUUID(),
            inviterId,
            inviteeId,
            status,
        });
    }
}

export async function removeFriendship(inviterId: string, friendshipId: string) {
    await db.update(friendships)
        .set({ status: "REMOVED", updatedAt: new Date() })
        .where(and(eq(friendships.id, friendshipId), eq(friendships.inviterId, inviterId)));
}

export async function cancelInviteByToken(inviterId: string, tokenId: string) {
    await db.update(inviteTokens)
        .set({ usedAt: new Date() }) // marking used effectively cancels it
        .where(and(eq(inviteTokens.id, tokenId), eq(inviteTokens.inviterId, inviterId)));
}

export async function getFriendsList(userId: string) {
    // A mengundang B, B adalah invitee dengan status ACCEPTED
    // A dapat melihat B di daftar temannya
    const results = await db.select({
        friendshipId: friendships.id,
        status: friendships.status,
        inviteeId: user.id,
        inviteeName: user.name,
        inviteeEmail: user.email,
        createdAt: friendships.createdAt
    })
    .from(friendships)
    .innerJoin(user, eq(friendships.inviteeId, user.id))
    .where(and(
        eq(friendships.inviterId, userId),
        eq(friendships.status, "ACCEPTED")
    ));
    
    return results;
}

export async function getPendingInvitesTokens(userId: string) {
    const results = await db.select()
        .from(inviteTokens)
        .where(and(
            eq(inviteTokens.inviterId, userId),
            isNull(inviteTokens.usedAt),
            gt(inviteTokens.expiresAt, new Date())
        ));
        
    return results;
}
