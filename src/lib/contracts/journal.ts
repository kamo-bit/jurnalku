export type ActionResponse<T = unknown> = 
    | { ok: true; data: T }
    | { ok: false; error: string };

export interface CreateEntryInput {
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
}

export interface TogglePrivacyInput {
    entryId: string;
    nextStatus: "LOCKED" | "UNLOCKED";
}

export interface GetMyEntriesParams {
    page?: number;
    search?: string;
    tag?: string;
    date?: string;
    dateEnd?: string;
}

export interface SearchEntriesParams {
    query: string;
    page?: number;
}

export interface TimelineParams {
    page?: number;
}

export interface CalendarQueryParams {
    month: number; // 1-12
    year: number;
    rangeStart: string;
    rangeEnd: string;
    timeZone: string;
}

export interface FriendEntriesParams {
    friendId: string;
    page?: number;
}

export interface FriendEntryByIdParams {
    friendId: string;
    entryId: string;
}
