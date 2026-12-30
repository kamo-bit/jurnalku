export interface DraftData {
    title: string;
    content: string;
    tags: string[];
    createdAt?: string;
    // The saved version this draft was written on top of; absent for entries never saved.
    baseUpdatedAt?: string;
    // Written for an entry the account does not have yet.
    isNew?: boolean;
}

interface SavedEntry {
    title: string;
    content: string;
    tags: string[];
    createdAt: Date | string;
    updatedAt: Date | string;
}

const seconds = (value: Date | string) => Math.floor(new Date(value).getTime() / 1000);

// A draft may only replace the saved entry by itself when nothing was saved after it was written.
export function reconcileDraft(draft: DraftData, saved: SavedEntry): "discard" | "restore" | "ask" {
    const same = draft.title.trim() === saved.title.trim() && draft.content === saved.content
        && [...draft.tags].sort().join() === [...saved.tags].sort().join()
        && (!draft.createdAt || seconds(draft.createdAt) === seconds(saved.createdAt));
    if (same) return "discard";
    return draft.baseUpdatedAt && seconds(draft.baseUpdatedAt) === seconds(saved.updatedAt) ? "restore" : "ask";
}

const PREFIX = "jurnalku_draft_";
const text = (value: unknown) => typeof value === "string" ? value : "";
const time = (value: unknown) => typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : undefined;

export function saveDraft(key: string, draft: DraftData): boolean {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(draft));
        return true;
    } catch {
        return false;
    }
}

// Reads whatever is there without size limits: a draft that is too long to save must still be shown.
export function loadDraft(key: string): DraftData | null {
    try {
        const raw: unknown = JSON.parse(localStorage.getItem(PREFIX + key) ?? "null");
        if (!raw || typeof raw !== "object") return null;
        const { title, content, tags, createdAt, baseUpdatedAt, isNew } = raw as Record<string, unknown>;
        return {
            title: text(title), content: text(content), tags: Array.isArray(tags) ? tags.filter(tag => typeof tag === "string") : [],
            createdAt: time(createdAt), baseUpdatedAt: time(baseUpdatedAt), isNew: isNew === true,
        };
    } catch {
        return null;
    }
}

export function clearDraft(key: string) {
    try {
        localStorage.removeItem(PREFIX + key);
    } catch {
        // Storage is blocked, so there is no draft either.
    }
}

/** The entry ids that have a draft of this account on this device; "new" is one from the old editor. */
export function listDrafts(userId: string): string[] {
    try {
        const start = `${PREFIX}${userId}_`;
        return Object.keys(localStorage).filter(key => key.startsWith(start)).map(key => key.slice(start.length));
    } catch {
        return [];
    }
}
