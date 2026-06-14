import { db } from "@/lib/db";
import { journalEntries, tags as tagsTable, friendships } from "@/lib/db/schema";
import { eq, and, desc, like, or, gte, lt, inArray } from "drizzle-orm";

export async function createEntry(userId: string, title: string | undefined, content: string, tags?: string[], createdAt?: Date) {
    const entryId = crypto.randomUUID();
    
    await db.transaction(async (tx) => {
        await tx.insert(journalEntries).values({
            id: entryId,
            userId,
            title,
            content,
            privacyStatus: 'LOCKED',
            createdAt: createdAt || new Date(),
            updatedAt: new Date(),
        });

        if (tags && tags.length > 0) {
            const tagValues = tags.map(tag => ({
                id: crypto.randomUUID(),
                entryId,
                name: tag.toLowerCase()
            }));
            await tx.insert(tagsTable).values(tagValues);
        }
    });
    
    return entryId;
}

export async function getEntryById(userId: string, entryId: string) {
    const entry = await db.query.journalEntries.findFirst({
        where: and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId))
    });
    return entry;
}

export async function getEntryWithTags(userId: string, entryId: string) {
    const entry = await db
        .select({
            id: journalEntries.id,
            userId: journalEntries.userId,
            title: journalEntries.title,
            content: journalEntries.content,
            privacyStatus: journalEntries.privacyStatus,
            createdAt: journalEntries.createdAt,
            updatedAt: journalEntries.updatedAt,
        })
        .from(journalEntries)
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)))
        .limit(1)
        .then(rows => rows[0] ?? null);

    if (!entry) return null;

    const entryTags = await db
        .select({ name: tagsTable.name })
        .from(tagsTable)
        .where(eq(tagsTable.entryId, entryId));

    return { ...entry, tags: entryTags };
}


export async function updateEntry(userId: string, entryId: string, title?: string, content?: string, tags?: string[], createdAt?: Date) {
    const entry = await getEntryById(userId, entryId);
    if (!entry) throw new Error("Entry not found or unauthorized");

    await db.transaction(async (tx) => {
        const updates: Partial<{ title: string; content: string; createdAt: Date; updatedAt: Date }> = { updatedAt: new Date() };
        if (title !== undefined) updates.title = title;
        if (content !== undefined) updates.content = content;
        if (createdAt !== undefined) updates.createdAt = createdAt;

        if (Object.keys(updates).length > 1) {
            await tx.update(journalEntries)
                .set(updates)
                .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)));
        }

        if (tags !== undefined) {
            await tx.delete(tagsTable).where(eq(tagsTable.entryId, entryId));
            
            if (tags.length > 0) {
                const tagValues = tags.map(tag => ({
                    id: crypto.randomUUID(),
                    entryId,
                    name: tag.toLowerCase()
                }));
                await tx.insert(tagsTable).values(tagValues);
            }
        }
    });
}

export async function deleteEntry(userId: string, entryId: string) {
    const result = await db.delete(journalEntries)
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)));
    return result;
}

export async function togglePrivacy(userId: string, entryId: string, nextStatus: "LOCKED" | "UNLOCKED") {
    const result = await db.update(journalEntries)
        .set({ privacyStatus: nextStatus, updatedAt: new Date() })
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)));
    return result;
}

export async function getEntries(userId: string, params: { page?: number; search?: string; tag?: string; date?: string }) {
    const page = params.page || 1;
    const limit = 20;
    const offset = (page - 1) * limit;

    const conditions = [eq(journalEntries.userId, userId)];

    if (params.search) {
        conditions.push(like(journalEntries.title, `%${params.search}%`));
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query: any = db.select({
        id: journalEntries.id,
        title: journalEntries.title,
        content: journalEntries.content,
        privacyStatus: journalEntries.privacyStatus,
        createdAt: journalEntries.createdAt,
        updatedAt: journalEntries.updatedAt
    }).from(journalEntries);

    if (params.tag) {
        query = query.innerJoin(tagsTable, eq(journalEntries.id, tagsTable.entryId));
        conditions.push(eq(tagsTable.name, params.tag.toLowerCase()));
    }

    const entries = await query.where(and(...conditions))
        .orderBy(desc(journalEntries.createdAt))
        .limit(limit)
        .offset(offset);

    if (entries.length === 0) return [];

    const entryIds = entries.map((e: any) => e.id);
    const entriesTags = await db.select()
        .from(tagsTable)
        .where(inArray(tagsTable.entryId, entryIds));

    return entries.map((e: any) => ({
        ...e,
        tags: entriesTags.filter(t => t.entryId === e.id).map(t => ({ id: t.id, name: t.name }))
    }));
}

export async function searchEntries(userId: string, query: string, page: number = 1) {
    const limit = 20;
    const offset = (page - 1) * limit;
    const searchTerm = `%${query}%`;
    
    const entries = await db.select({
        id: journalEntries.id,
        title: journalEntries.title,
        content: journalEntries.content,
        privacyStatus: journalEntries.privacyStatus,
        createdAt: journalEntries.createdAt,
    })
    .from(journalEntries)
    .where(
        and(
            eq(journalEntries.userId, userId),
            or(
                like(journalEntries.title, searchTerm),
                like(journalEntries.content, searchTerm)
            )
        )
    )
    .orderBy(desc(journalEntries.createdAt))
    .limit(limit)
    .offset(offset);
    
    const mappedEntries = entries.map(entry => {
        let snippet = entry.content;
        const matchIdx = snippet.toLowerCase().indexOf(query.toLowerCase());
        if (matchIdx > -1) {
            const start = Math.max(0, matchIdx - 40);
            const end = Math.min(snippet.length, matchIdx + query.length + 40);
            snippet = (start > 0 ? "..." : "") + snippet.substring(start, end) + (end < snippet.length ? "..." : "");
        } else {
            snippet = snippet.substring(0, 100) + (snippet.length > 100 ? "..." : "");
        }
        
        return {
            id: entry.id,
            title: entry.title,
            privacyStatus: entry.privacyStatus,
            createdAt: entry.createdAt,
            contentSnippet: snippet,
        };
    });

    if (mappedEntries.length === 0) return [];

    const entryIds = mappedEntries.map((e: any) => e.id);
    const entriesTags = await db.select()
        .from(tagsTable)
        .where(inArray(tagsTable.entryId, entryIds));

    return mappedEntries.map((e: any) => ({
        ...e,
        tags: entriesTags.filter(t => t.entryId === e.id).map(t => ({ id: t.id, name: t.name }))
    }));
}

export async function getTimeline(userId: string, page: number = 1) {
    const limit = 20;
    const offset = (page - 1) * limit;

    const entries = await db.select()
        .from(journalEntries)
        .where(eq(journalEntries.userId, userId))
        .orderBy(desc(journalEntries.createdAt))
        .limit(limit)
        .offset(offset);

    if (entries.length === 0) return [];

    const entryIds = entries.map((e: any) => e.id);
    const entriesTags = await db.select()
        .from(tagsTable)
        .where(inArray(tagsTable.entryId, entryIds));

    return entries.map((e: any) => ({
        ...e,
        tags: entriesTags.filter(t => t.entryId === e.id).map(t => ({ id: t.id, name: t.name }))
    }));
}

export async function getCalendarEntryDays(userId: string, month: number, year: number) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);
    
    const entries = await db.select({ createdAt: journalEntries.createdAt })
        .from(journalEntries)
        .where(
            and(
                eq(journalEntries.userId, userId),
                gte(journalEntries.createdAt, startDate),
                lt(journalEntries.createdAt, endDate)
            )
        );
        
    const days = new Set<number>();
    for (const entry of entries) {
        days.add(entry.createdAt.getDate());
    }
    
    return Array.from(days);
}

async function checkFriendship(inviterId: string, inviteeId: string) {
    const link = await db.query.friendships.findFirst({
        where: and(
            eq(friendships.inviterId, inviterId),
            eq(friendships.inviteeId, inviteeId),
            eq(friendships.status, "ACCEPTED")
        )
    });
    return !!link;
}

export async function getFriendUnlockedEntries(currentUserId: string, friendId: string, page: number = 1) {
    const isFriend = await checkFriendship(friendId, currentUserId);
    if (!isFriend) throw new Error("Unauthorized: not friends or invite not accepted");

    const limit = 20;
    const offset = (page - 1) * limit;

    const entries = await db.select()
        .from(journalEntries)
        .where(
            and(
                eq(journalEntries.userId, friendId),
                eq(journalEntries.privacyStatus, "UNLOCKED")
            )
        )
        .orderBy(desc(journalEntries.createdAt))
        .limit(limit)
        .offset(offset);

    if (entries.length === 0) return [];

    const entryIds = entries.map((e: any) => e.id);
    const entriesTags = await db.select()
        .from(tagsTable)
        .where(inArray(tagsTable.entryId, entryIds));

    return entries.map((e: any) => ({
        ...e,
        tags: entriesTags.filter(t => t.entryId === e.id).map(t => ({ id: t.id, name: t.name }))
    }));
}

export async function getFriendUnlockedEntryById(currentUserId: string, friendId: string, entryId: string) {
    const isFriend = await checkFriendship(friendId, currentUserId);
    if (!isFriend) throw new Error("Unauthorized");

    const entry = await db.query.journalEntries.findFirst({
        where: and(
            eq(journalEntries.id, entryId),
            eq(journalEntries.userId, friendId),
            eq(journalEntries.privacyStatus, "UNLOCKED")
        )
    });

    if (!entry) throw new Error("Entry not found or is locked");
    
    return entry;
}
