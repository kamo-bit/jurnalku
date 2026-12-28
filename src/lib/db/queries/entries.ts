import "server-only";
import { db } from "@/lib/db";
import { journalEntries, tags as tagsTable, friendships } from "@/lib/db/schema";
import { eq, and, desc, gte, lt, inArray, exists, sql, type SQL } from "drizzle-orm";
import { sanitizeJournalHtml } from "@/lib/journal-html";
import { htmlToText } from "@/lib/plain-text";
import { UserFacingError } from "@/lib/errors";
import type { GetMyEntriesParams, CalendarQueryParams } from "@/lib/contracts/journal";

type Entry = typeof journalEntries.$inferSelect;
const PAGE_SIZE = 20;
const SEARCH_BATCH = 100;
const newestFirst = [desc(journalEntries.createdAt), desc(journalEntries.id)];
const clean = <T extends { content: string }>(entry: T): T => ({ ...entry, content: sanitizeJournalHtml(entry.content) });

async function withTags(entries: Entry[]) {
    if (!entries.length) return [];
    const rows = await db.select().from(tagsTable).where(inArray(tagsTable.entryId, entries.map(entry => entry.id)));
    return entries.map(entry => ({ ...clean(entry), tags: rows.filter(tag => tag.entryId === entry.id).map(tag => ({ id: tag.id, name: tag.name })) }));
}

export async function createEntry(userId: string, title: string | undefined, content: string, tags?: string[], createdAt?: Date) {
    const id = crypto.randomUUID();
    const insert = db.insert(journalEntries).values({ id, userId, title, content: sanitizeJournalHtml(content), privacyStatus: "LOCKED", createdAt: createdAt || new Date(), updatedAt: new Date() })
        .returning({ id: journalEntries.id, updatedAt: journalEntries.updatedAt });
    if (!tags?.length) return (await insert)[0];
    const [created] = await db.batch([insert, db.insert(tagsTable).values(tags.map(name => ({ id: crypto.randomUUID(), entryId: id, name: name.toLowerCase() })))]);
    return created[0];
}

export async function getEntryById(userId: string, entryId: string) {
    const entry = await db.query.journalEntries.findFirst({ where: and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)) });
    return entry ? clean(entry) : undefined;
}

export async function getEntryWithTags(userId: string, entryId: string) {
    const entry = await getEntryById(userId, entryId);
    return entry ? (await withTags([entry]))[0] : null;
}

export async function updateEntry(userId: string, entryId: string, title?: string, content?: string, tags?: string[], createdAt?: Date) {
    const updates: Partial<Entry> = { updatedAt: new Date() };
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = sanitizeJournalHtml(content);
    if (createdAt !== undefined) updates.createdAt = createdAt;
    const owned = db.select({ id: journalEntries.id }).from(journalEntries).where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)));
    const update = db.update(journalEntries).set(updates).where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId))).returning({ updatedAt: journalEntries.updatedAt });
    const removeTags = db.delete(tagsTable).where(and(eq(tagsTable.entryId, entryId), exists(owned)));
    let changed;
    if (tags?.length) {
        const values = sql.join(tags.map(name => sql`(${crypto.randomUUID()}, ${entryId}, ${name.toLowerCase()})`), sql`, `);
        [changed] = await db.batch([update, removeTags, db.run(sql`WITH new_tags(id, entry_id, name) AS (VALUES ${values})
            INSERT INTO tags (id, entry_id, name) SELECT id, entry_id, name FROM new_tags WHERE ${exists(owned)}`)]);
    } else if (tags !== undefined) [changed] = await db.batch([update, removeTags]);
    else changed = await update;
    if (!changed.length) throw new UserFacingError("Tulisannya nggak ketemu atau bukan milikmu.");
    return changed[0];
}

export async function deleteEntry(userId: string, entryId: string) {
    const owned = db.select({ id: journalEntries.id }).from(journalEntries).where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)));
    const [, removed] = await db.batch([
        db.delete(tagsTable).where(and(eq(tagsTable.entryId, entryId), exists(owned))),
        db.delete(journalEntries).where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId))).returning({ id: journalEntries.id }),
    ]);
    if (!removed.length) throw new UserFacingError("Tulisannya nggak ketemu atau bukan milikmu.");
}

export async function togglePrivacy(userId: string, entryId: string, nextStatus: "LOCKED" | "UNLOCKED") {
    const changed = await db.update(journalEntries).set({ privacyStatus: nextStatus, updatedAt: new Date() })
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId))).returning({ id: journalEntries.id });
    if (!changed.length) throw new UserFacingError("Tulisannya nggak ketemu atau bukan milikmu.");
}

const searchable = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

// Content is stored as HTML, so matching it in SQL would also match tags and escaped characters.
// Read in batches to keep memory bounded, and stop as soon as the requested page is full.
async function searchPage(where: SQL | undefined, search: string, page: number) {
    const needle = searchable(search);
    const found: Entry[] = [];
    let skip = (page - 1) * PAGE_SIZE;
    for (let offset = 0; ; offset += SEARCH_BATCH) {
        const batch = await db.select().from(journalEntries).where(where).orderBy(...newestFirst).limit(SEARCH_BATCH).offset(offset);
        for (const entry of batch) {
            if (!searchable(entry.title ?? "").includes(needle) && !searchable(htmlToText(entry.content)).includes(needle)) continue;
            if (skip > 0) { skip--; continue; }
            found.push(entry);
            if (found.length === PAGE_SIZE) return found;
        }
        if (batch.length < SEARCH_BATCH) return found;
    }
}

export async function getEntries(userId: string, params: GetMyEntriesParams) {
    const conditions = [eq(journalEntries.userId, userId)];
    if (params.date && params.dateEnd) conditions.push(gte(journalEntries.createdAt, new Date(params.date)), lt(journalEntries.createdAt, new Date(params.dateEnd)));
    if (params.tag) conditions.push(inArray(journalEntries.id, db.select({ entryId: tagsTable.entryId }).from(tagsTable).where(eq(tagsTable.name, params.tag.toLowerCase()))));
    const page = params.page || 1;
    if (params.search) return withTags(await searchPage(and(...conditions), params.search, page));
    return withTags(await db.select().from(journalEntries).where(and(...conditions))
        .orderBy(...newestFirst).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE));
}

export async function searchEntries(userId: string, query: string, page = 1) {
    const entries = await getEntries(userId, { search: query, page });
    return entries.map(entry => ({ ...entry, contentSnippet: htmlToText(entry.content).slice(0, 200) }));
}
export async function getTimeline(userId: string, page = 1) { return getEntries(userId, { page }); }

export async function getCalendarEntryDays(userId: string, params: CalendarQueryParams) {
    const entries = await db.select({ createdAt: journalEntries.createdAt }).from(journalEntries)
        .where(and(eq(journalEntries.userId, userId), gte(journalEntries.createdAt, new Date(params.rangeStart)), lt(journalEntries.createdAt, new Date(params.rangeEnd))));
    const formatter = new Intl.DateTimeFormat("en-US", { timeZone: params.timeZone, day: "numeric" });
    return [...new Set(entries.map(entry => Number(formatter.format(entry.createdAt))))];
}

function grant(inviterId: string, inviteeId: string) {
    return db.select({ id: friendships.id }).from(friendships)
        .where(and(eq(friendships.inviterId, inviterId), eq(friendships.inviteeId, inviteeId), eq(friendships.status, "ACCEPTED")));
}

export async function getFriendUnlockedEntries(currentUserId: string, friendId: string, page = 1) {
    if (!(await grant(friendId, currentUserId)).length) throw new UserFacingError("Akses jurnalnya nggak tersedia atau sudah dicabut.");
    const entries = await db.select().from(journalEntries)
        .where(and(eq(journalEntries.userId, friendId), eq(journalEntries.privacyStatus, "UNLOCKED"), exists(grant(friendId, currentUserId))))
        .orderBy(desc(journalEntries.createdAt), desc(journalEntries.id)).limit(20).offset((page - 1) * 20);
    return withTags(entries);
}

export async function getFriendUnlockedEntryById(currentUserId: string, friendId: string, entryId: string) {
    const [entry] = await db.select().from(journalEntries)
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, friendId), eq(journalEntries.privacyStatus, "UNLOCKED"), exists(grant(friendId, currentUserId))));
    if (!entry) throw new UserFacingError("Tulisannya nggak tersedia atau aksesnya sudah dicabut.");
    return (await withTags([entry]))[0];
}
