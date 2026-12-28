export interface DraftData {
    title: string;
    content: string;
    tags: string[];
    createdAt?: string;
    // The saved version this draft was written on top of; absent for entries never saved.
    baseUpdatedAt?: string;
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
