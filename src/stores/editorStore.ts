import { create } from "zustand";
import { z } from "zod";
import type { DraftData } from "@/lib/draft";

const draftSchema = z.object({ title: z.string().max(300), content: z.string().max(200000), tags: z.array(z.string().max(30)).max(10), createdAt: z.iso.datetime({ offset: true }).optional(), baseUpdatedAt: z.iso.datetime({ offset: true }).optional() });

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface EditorState {
    saveStatus: SaveStatus;
    setSaveStatus: (status: SaveStatus) => void;

    saveDraftToLocal: (key: string, draft: DraftData) => boolean;
    loadDraftFromLocal: (key: string) => DraftData | null;
    clearDraftFromLocal: (key: string) => void;
}

export const useEditorStore = create<EditorState>()((set) => ({
    saveStatus: "idle",
    setSaveStatus: (status) => set({ saveStatus: status }),

    saveDraftToLocal: (key: string, draft: DraftData) => {
        try {
            localStorage.setItem(`jurnalku_draft_${key}`, JSON.stringify(draft));
            return true;
        } catch {
            return false;
        }
    },

    loadDraftFromLocal: (key: string): DraftData | null => {
        try {
            const raw = localStorage.getItem(`jurnalku_draft_${key}`);
            if (!raw) return null;
            const parsed = draftSchema.safeParse(JSON.parse(raw));
            return parsed.success ? parsed.data : null;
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
