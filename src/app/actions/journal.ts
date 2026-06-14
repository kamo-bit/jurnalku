"use server";

import { requireUser } from "@/lib/auth/helpers";
import { 
    createEntry, updateEntry, deleteEntry, togglePrivacy, getEntries, getEntryById, getEntryWithTags, searchEntries, getTimeline, getCalendarEntryDays,
    getFriendUnlockedEntries, getFriendUnlockedEntryById
} from "@/lib/db/queries/entries";
import { 
    ActionResponse, CreateEntryInput, UpdateEntryInput, TogglePrivacyInput, GetMyEntriesParams, SearchEntriesParams, TimelineParams, CalendarQueryParams, FriendEntriesParams, FriendEntryByIdParams
} from "@/lib/contracts/journal";

export async function createEntryAction(input: CreateEntryInput): Promise<ActionResponse<{ id: string }>> {
    try {
        const user = await requireUser();
        if (!input.content) return { ok: false, error: "Content is required" };
        
        let processedTags: string[] | undefined;
        if (input.tags) {
            if (input.tags.length > 10) return { ok: false, error: "Maximum 10 tags allowed" };
            processedTags = [];
            for (const t of input.tags) {
                if (t.length > 30) return { ok: false, error: "Tag maximum length is 30 characters" };
                processedTags.push(t.toLowerCase());
            }
        }

        const createdAtDate = input.createdAt ? new Date(input.createdAt) : undefined;
        const entryId = await createEntry(user.id, input.title, input.content, processedTags, createdAtDate);
        return { ok: true, data: { id: entryId } };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to create entry" };
    }
}

export async function updateEntryAction(input: UpdateEntryInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        
        let processedTags: string[] | undefined;
        if (input.tags) {
            if (input.tags.length > 10) return { ok: false, error: "Maximum 10 tags allowed" };
            processedTags = [];
            for (const t of input.tags) {
                if (t.length > 30) return { ok: false, error: "Tag maximum length is 30 characters" };
                processedTags.push(t.toLowerCase());
            }
        }
        
        const createdAtDate = input.createdAt ? new Date(input.createdAt) : undefined;
        await updateEntry(user.id, input.entryId, input.title, input.content, processedTags, createdAtDate);
        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to update entry" };
    }
}

export async function deleteEntryAction(input: { entryId: string }): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        await deleteEntry(user.id, input.entryId);
        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to delete entry" };
    }
}

export async function togglePrivacyAction(input: TogglePrivacyInput): Promise<ActionResponse<null>> {
    try {
        const user = await requireUser();
        if (input.nextStatus !== "LOCKED" && input.nextStatus !== "UNLOCKED") {
            return { ok: false, error: "Invalid status" };
        }
        await togglePrivacy(user.id, input.entryId, input.nextStatus);
        return { ok: true, data: null };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to toggle privacy" };
    }
}

export async function getMyEntries(params: GetMyEntriesParams): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const entries = await getEntries(user.id, params);
        return { ok: true, data: entries };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch entries" };
    }
}

export async function getMyEntryById(entryId: string): Promise<ActionResponse<unknown>> {
    try {
        const user = await requireUser();
        const entry = await getEntryById(user.id, entryId);
        if (!entry) return { ok: false, error: "Entry not found" };
        return { ok: true, data: entry };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch entry" };
    }
}

export async function getMyEntryWithTagsAction(entryId: string): Promise<ActionResponse<unknown>> {
    try {
        const user = await requireUser();
        const entry = await getEntryWithTags(user.id, entryId);
        if (!entry) return { ok: false, error: "Entry not found" };
        return { ok: true, data: entry };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch entry" };
    }
}


export async function searchEntriesAction(params: SearchEntriesParams): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const results = await searchEntries(user.id, params.query, params.page);
        return { ok: true, data: results };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to search entries" };
    }
}

export async function getTimelineAction(params: TimelineParams): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const results = await getTimeline(user.id, params.page);
        return { ok: true, data: results };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch timeline" };
    }
}

export async function getCalendarEntryDaysAction(params: CalendarQueryParams): Promise<ActionResponse<number[]>> {
    try {
        const user = await requireUser();
        const results = await getCalendarEntryDays(user.id, params.month, params.year);
        return { ok: true, data: results };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch calendar days" };
    }
}

export async function getFriendUnlockedEntriesAction(params: FriendEntriesParams): Promise<ActionResponse<unknown[]>> {
    try {
        const user = await requireUser();
        const entries = await getFriendUnlockedEntries(user.id, params.friendId, params.page);
        return { ok: true, data: entries };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch friend entries" };
    }
}

export async function getFriendUnlockedEntryByIdAction(params: FriendEntryByIdParams): Promise<ActionResponse<unknown>> {
    try {
        const user = await requireUser();
        const entry = await getFriendUnlockedEntryById(user.id, params.friendId, params.entryId);
        return { ok: true, data: entry };
    } catch (e: unknown) {
        return { ok: false, error: (e as Error).message || "Failed to fetch friend entry" };
    }
}
