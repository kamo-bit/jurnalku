import "server-only";
import { db } from "@/lib/db";
import { friendships, inviteTokens, user } from "@/lib/db/schema";
import { eq, and, gt, isNull, desc, sql } from "drizzle-orm";
import { UserFacingError } from "@/lib/errors";

export async function createInviteToken(inviterId: string, email?: string) {
    const token = crypto.randomUUID(); // Guaranteed >= 32 chars and v4 UUID
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours
    
    await db.insert(inviteTokens).values({
        id: crypto.randomUUID(),
        token,
        inviterId,
        inviteeEmail: email?.trim().toLowerCase(),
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
        inviteeEmail: inviteTokens.inviteeEmail,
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

export function assertInviteRecipient(record: { inviterId: string; inviteeEmail: string | null }, actor: { id: string; email: string; emailVerified: boolean }) {
    if (record.inviterId === actor.id) throw new UserFacingError("Ini undanganmu sendiri. Kirim ke temanmu, ya.");
    if (record.inviteeEmail && record.inviteeEmail.toLowerCase() !== actor.email.toLowerCase()) {
        throw new UserFacingError("Undangan ini buat akun lain. Masuk pakai email yang diundang, ya.");
    }
    if (record.inviteeEmail && !actor.emailVerified) throw new UserFacingError("Verifikasi emailmu dulu supaya bisa terima undangan ini.");
}

export async function decideInvite(token: string, actor: { id: string; email: string; emailVerified: boolean }, status: "ACCEPTED" | "REJECTED") {
    const record = await getValidInviteToken(token);
    if (!record) throw new UserFacingError("Undangannya sudah dipakai, dibatalkan, atau waktunya habis. Minta link baru ke temanmu, ya.");
    assertInviteRecipient(record, actor);
    // libSQL batches run in one transaction, without holding an interactive local connection.
    // Recheck validity inside BOTH writes so a concurrent claimant can never create a second grant.
    const now = Math.floor(Date.now() / 1000);
    const [, consumed] = await db.batch([
        db.run(sql`INSERT INTO friendships (id, inviter_id, invitee_id, status, created_at, updated_at)
            SELECT ${crypto.randomUUID()}, inviter_id, ${actor.id}, ${status}, ${now}, ${now}
            FROM invite_tokens WHERE token = ${token} AND used_at IS NULL AND expires_at > ${now}
            ON CONFLICT (inviter_id, invitee_id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at
            WHERE excluded.status = 'ACCEPTED' OR friendships.status != 'ACCEPTED'`),
        db.update(inviteTokens).set({ usedAt: new Date(now * 1000) })
            .where(and(eq(inviteTokens.id, record.id), isNull(inviteTokens.usedAt), gt(inviteTokens.expiresAt, new Date(now * 1000))))
            .returning({ id: inviteTokens.id }),
    ]);
    if (!consumed.length) throw new UserFacingError("Undangannya sudah dipakai, dibatalkan, atau waktunya habis. Minta link baru ke temanmu, ya.");
}

export async function removeFriendship(inviterId: string, friendshipId: string) {
    const [removed] = await db.batch([
    db.update(friendships)
        .set({ status: "REMOVED", updatedAt: new Date() })
        .where(and(eq(friendships.id, friendshipId), eq(friendships.inviterId, inviterId), eq(friendships.status, "ACCEPTED")))
        .returning({ id: friendships.id }),
    // Old unbound links could otherwise let a removed reader regain access.
    db.update(inviteTokens).set({ usedAt: new Date() }).where(and(eq(inviteTokens.inviterId, inviterId), isNull(inviteTokens.usedAt), sql`changes() > 0`)),
    ]);
    if (!removed.length) throw new UserFacingError("Akses teman ini sudah nggak ada.");
}

export async function cancelInviteByToken(inviterId: string, tokenId: string) {
    const cancelled = await db.update(inviteTokens)
        .set({ usedAt: new Date() }) // marking used effectively cancels it
        .where(and(eq(inviteTokens.id, tokenId), eq(inviteTokens.inviterId, inviterId), isNull(inviteTokens.usedAt)))
        .returning({ id: inviteTokens.id });
    if (!cancelled.length) throw new UserFacingError("Undangannya nggak ketemu atau sudah dipakai.");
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
        )).orderBy(desc(inviteTokens.createdAt));
        
    return results;
}

export async function getReadableAuthors(userId: string) {
    return db.select({ id: user.id, name: user.name, email: user.email })
        .from(friendships).innerJoin(user, eq(friendships.inviterId, user.id))
        .where(and(eq(friendships.inviteeId, userId), eq(friendships.status, "ACCEPTED")));
}
