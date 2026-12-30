import "server-only";
import { db } from "@/lib/db";
import { journalEntries, tags as tagsTable, friendships } from "@/lib/db/schema";
import { eq, and, or, desc, gte, lt, inArray, exists, sql } from "drizzle-orm";
import { sanitizeJournalHtml } from "@/lib/journal-html";
import { UserFacingError } from "@/lib/errors";
import type { BookIndex, BookPage } from "@/lib/contracts/journal";
import type { bookPageSchema } from "@/lib/validation";
import type { z } from "zod";

type BookPageParams = z.output<typeof bookPageSchema>;

type Entry = typeof journalEntries.$inferSelect;
const PAGE_SIZE = 20;
const newestFirst = [desc(journalEntries.createdAt), desc(journalEntries.id)];
const clean = <T extends { content: string }>(entry: T): T => ({ ...entry, content: sanitizeJournalHtml(entry.content) });

async function withTags(entries: Entry[]) {
    if (!entries.length) return [];
    const rows = await db.select().from(tagsTable).where(inArray(tagsTable.entryId, entries.map(entry => entry.id)));
    return entries.map(entry => ({ ...clean(entry), tags: rows.filter(tag => tag.entryId === entry.id).map(tag => ({ id: tag.id, name: tag.name })) }));
}

const changedElsewhere = () => new UserFacingError("Tulisan ini sudah berubah di perangkat lain.", "CONFLICT");
const missing = () => new UserFacingError("Tulisannya nggak ketemu atau bukan milikmu.", "NOT_FOUND");
// Stored times have whole seconds, so two quick saves could look like the same version.
const nextVersion = () => sql`max(${Math.floor(Date.now() / 1000)}, ${journalEntries.updatedAt} + 1)`;
const ownedVersion = (userId: string, entryId: string, base?: Date) =>
    and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId), base && eq(journalEntries.updatedAt, base));
const tagRows = (entryId: string, tags: string[]) => sql.join(tags.map(name => sql`(${crypto.randomUUID()}, ${entryId}, ${name.toLowerCase()})`), sql`, `);

export async function createEntry(userId: string, title: string | undefined, content: string, tags?: string[], createdAt?: Date, id: string = crypto.randomUUID()) {
    const insert = db.insert(journalEntries).values({ id, userId, title, content: sanitizeJournalHtml(content), privacyStatus: "LOCKED", createdAt: createdAt || new Date(), updatedAt: new Date() })
        .onConflictDoNothing().returning({ id: journalEntries.id, updatedAt: journalEntries.updatedAt });
    // The tags are only added when the row above was really inserted by this call.
    const created = tags?.length
        ? (await db.batch([insert, db.run(sql`WITH new_tags(id, entry_id, name) AS (VALUES ${tagRows(id, tags)})
            INSERT INTO tags (id, entry_id, name) SELECT id, entry_id, name FROM new_tags WHERE changes() > 0`)]))[0]
        : await insert;
    if (created.length) return { ...created[0], existed: false };
    // A repeated save after a lost connection: report the version that did arrive.
    const [stored] = await db.select({ id: journalEntries.id, updatedAt: journalEntries.updatedAt }).from(journalEntries).where(ownedVersion(userId, id));
    if (!stored) throw missing();
    return { ...stored, existed: true };
}

export async function getEntryById(userId: string, entryId: string) {
    const entry = await db.query.journalEntries.findFirst({ where: and(eq(journalEntries.id, entryId), eq(journalEntries.userId, userId)) });
    return entry ? clean(entry) : undefined;
}

export async function getEntryWithTags(userId: string, entryId: string) {
    const entry = await getEntryById(userId, entryId);
    return entry ? (await withTags([entry]))[0] : null;
}

export async function updateEntry(userId: string, entryId: string, title?: string, content?: string, tags?: string[], createdAt?: Date, base?: Date) {
    const safe = content === undefined ? undefined : sanitizeJournalHtml(content);
    const target = ownedVersion(userId, entryId, base);
    const allowed = exists(db.select({ id: journalEntries.id }).from(journalEntries).where(target));
    const update = db.update(journalEntries).set({
        updatedAt: nextVersion(),
        ...(title !== undefined && { title }), ...(safe !== undefined && { content: safe }), ...(createdAt !== undefined && { createdAt }),
    }).where(target).returning({ updatedAt: journalEntries.updatedAt });
    const removeTags = db.delete(tagsTable).where(and(eq(tagsTable.entryId, entryId), allowed));
    // Tags go first: once the entry has its new version, the version check would no longer match.
    const changed = tags === undefined ? await update
        : tags.length ? (await db.batch([removeTags, db.run(sql`WITH new_tags(id, entry_id, name) AS (VALUES ${tagRows(entryId, tags)})
            INSERT INTO tags (id, entry_id, name) SELECT id, entry_id, name FROM new_tags WHERE ${allowed}`), update]))[2]
        : (await db.batch([removeTags, update]))[1];
    if (changed.length) return changed[0];
    const stored = await getEntryWithTags(userId, entryId);
    if (!stored) throw missing();
    // The same save sent twice, because the first answer got lost, is not a conflict.
    const names = (list: string[]) => list.map(name => name.toLowerCase()).sort().join();
    const same = (title === undefined || title === (stored.title ?? "")) && (safe === undefined || safe === stored.content)
        && (tags === undefined || names(tags) === names(stored.tags.map(tag => tag.name)))
        && (createdAt === undefined || Math.floor(createdAt.getTime() / 1000) === Math.floor(stored.createdAt.getTime() / 1000));
    if (same) return { updatedAt: stored.updatedAt };
    throw changedElsewhere();
}

export async function deleteEntry(userId: string, entryId: string) {
    const [, removed] = await db.batch([
        db.delete(tagsTable).where(and(eq(tagsTable.entryId, entryId), exists(db.select({ id: journalEntries.id }).from(journalEntries).where(ownedVersion(userId, entryId))))),
        db.delete(journalEntries).where(ownedVersion(userId, entryId)).returning({ id: journalEntries.id }),
    ]);
    if (!removed.length) throw missing();
}

export async function togglePrivacy(userId: string, entryId: string, nextStatus: "LOCKED" | "UNLOCKED", base?: Date) {
    const changed = await db.update(journalEntries).set({ privacyStatus: nextStatus, updatedAt: nextVersion() })
        .where(ownedVersion(userId, entryId, base)).returning({ updatedAt: journalEntries.updatedAt });
    if (changed.length) return changed[0];
    throw await getEntryById(userId, entryId) ? changedElsewhere() : missing();
}

const BOOK_PAGE_SIZE = 200;

export async function getBookIndex(userId: string): Promise<BookIndex> {
    const rows = await db.select({ id: journalEntries.id, createdAt: journalEntries.createdAt, updatedAt: journalEntries.updatedAt })
        .from(journalEntries).where(eq(journalEntries.userId, userId)).orderBy(...newestFirst);
    return { entries: rows.map(row => [row.id, row.createdAt.getTime(), row.updatedAt.getTime()]) };
}

export async function getBookPage(userId: string, params: BookPageParams): Promise<BookPage> {
    const conditions = [eq(journalEntries.userId, userId)];
    if ("ids" in params) conditions.push(inArray(journalEntries.id, params.ids));
    else {
        const { from, to, cursor } = params;
        if (from) conditions.push(gte(journalEntries.createdAt, from));
        if (to) conditions.push(lt(journalEntries.createdAt, to));
        if (cursor) conditions.push(or(lt(journalEntries.createdAt, cursor.createdAt), and(eq(journalEntries.createdAt, cursor.createdAt), lt(journalEntries.id, cursor.id)))!);
    }
    const rows = await db.select().from(journalEntries).where(and(...conditions)).orderBy(...newestFirst).limit(BOOK_PAGE_SIZE);
    const last = rows.length === BOOK_PAGE_SIZE ? rows[rows.length - 1] : null;
    return {
        entries: (await withTags(rows)).map(entry => ({
            id: entry.id, title: entry.title ?? "", content: entry.content, tags: entry.tags.map(tag => tag.name),
            shared: entry.privacyStatus === "UNLOCKED", createdAt: entry.createdAt.getTime(), updatedAt: entry.updatedAt.getTime(),
        })),
        next: last && `${Math.floor(last.createdAt.getTime() / 1000)}_${last.id}`,
    };
}

function grant(inviterId: string, inviteeId: string) {
    return db.select({ id: friendships.id }).from(friendships)
        .where(and(eq(friendships.inviterId, inviterId), eq(friendships.inviteeId, inviteeId), eq(friendships.status, "ACCEPTED")));
}

export async function getFriendUnlockedEntries(currentUserId: string, friendId: string, page = 1) {
    if (!(await grant(friendId, currentUserId)).length) throw new UserFacingError("Akses jurnalnya nggak tersedia atau sudah dicabut.");
    const entries = await db.select().from(journalEntries)
        .where(and(eq(journalEntries.userId, friendId), eq(journalEntries.privacyStatus, "UNLOCKED"), exists(grant(friendId, currentUserId))))
        .orderBy(...newestFirst).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE);
    return withTags(entries);
}

export async function getFriendUnlockedEntryById(currentUserId: string, friendId: string, entryId: string) {
    const [entry] = await db.select().from(journalEntries)
        .where(and(eq(journalEntries.id, entryId), eq(journalEntries.userId, friendId), eq(journalEntries.privacyStatus, "UNLOCKED"), exists(grant(friendId, currentUserId))));
    if (!entry) throw new UserFacingError("Tulisannya nggak tersedia atau aksesnya sudah dicabut.");
    return (await withTags([entry]))[0];
}
