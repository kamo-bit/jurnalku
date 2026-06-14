import { create } from "zustand";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface DraftData {
    entryId?: string;
    title: string;
    content: string;
    tags: string[];
}

interface EditorState {
    saveStatus: SaveStatus;
    setSaveStatus: (status: SaveStatus) => void;

    saveDraftToLocal: (key: string, draft: DraftData) => void;
    loadDraftFromLocal: (key: string) => DraftData | null;
    clearDraftFromLocal: (key: string) => void;
}

export const useEditorStore = create<EditorState>()((set) => ({
    saveStatus: "idle",
    setSaveStatus: (status) => set({ saveStatus: status }),

    saveDraftToLocal: (key: string, draft: DraftData) => {
        try {
            localStorage.setItem(`jurnalku_draft_${key}`, JSON.stringify(draft));
        } catch {
            // localStorage not available
        }
    },

    loadDraftFromLocal: (key: string): DraftData | null => {
        try {
            const raw = localStorage.getItem(`jurnalku_draft_${key}`);
            if (!raw) return null;
            return JSON.parse(raw) as DraftData;
        } catch {
            return null;
        }
    },

    clearDraftFromLocal: (key: string) => {
        try {
            localStorage.removeItem(`jurnalku_draft_${key}`);
        } catch {
            // ignore
        }
    },
}));
