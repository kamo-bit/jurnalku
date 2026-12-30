import type { ErrorCode } from "@/lib/errors";

export type ActionResponse<T = unknown> = 
    | { ok: true; data: T }
    | { ok: false; error: string; code?: ErrorCode };

export interface CreateEntryInput {
    /** Chosen by the browser so a save can be repeated after a lost connection without a duplicate. */
    id?: string;
    title?: string;
    content: string;
    tags?: string[];
    createdAt?: Date | string;
}

export interface UpdateEntryInput {
    entryId: string;
    title?: string;
    content?: string;
    tags?: string[];
    createdAt?: Date | string;
    /** The saved version this change was made on. The save is refused if the entry changed since. */
    baseUpdatedAt?: Date | string;
}

export interface TogglePrivacyInput {
    entryId: string;
    nextStatus: "LOCKED" | "UNLOCKED";
    baseUpdatedAt?: Date | string;
}

export interface FriendEntriesParams {
    friendId: string;
    page?: number;
}

export interface FriendEntryByIdParams {
    friendId: string;
    entryId: string;
}

/** One entry as the book reads it. Times are milliseconds since 1970. */
export interface BookEntry {
    id: string;
    title: string;
    content: string;
    tags: string[];
    shared: boolean;
    createdAt: number;
    updatedAt: number;
}

/** Every entry of the account as [id, createdAt, updatedAt], enough for the shelf, the calendar and syncing. */
export interface BookIndex { entries: [id: string, createdAt: number, updatedAt: number][] }

export interface BookPage { entries: BookEntry[]; next: string | null }
