"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { JournalEditor } from "@/components/editor/JournalEditor";
import { LoadingState } from "@/components/shared/LoadingState";

const NEW_ENTRY_PATH = "/entry/new";

// The first save swaps the URL to the entry's edit page without a router navigation, which would
// remount the editor and drop focus mid-sentence. This page can therefore be shown under an edit
// URL: rightly for the entry it just created, wrongly when browser history returns to such a URL.
export function NewJournalEditor({ userId }: { userId: string }) {
    const pathname = usePathname();
    const [previousPath, setPreviousPath] = useState(pathname);
    const [createdPath, setCreatedPath] = useState<string | null>(null);
    const [session, setSession] = useState(0);
    const fromHistory = pathname !== createdPath && /^\/entry\/[^/]+\/edit$/.test(pathname);

    if (pathname !== previousPath) {
        setPreviousPath(pathname);
        // "Tulis cerita" was opened again after saving: start with an empty editor.
        if (pathname === NEW_ENTRY_PATH) { setSession(session + 1); setCreatedPath(null); }
    }

    const handleCreated = useCallback((entryId: string) => {
        const path = "/entry/" + entryId + "/edit";
        setCreatedPath(path);
        window.history.replaceState(null, "", path);
    }, []);

    // Let the server render the saved entry that belongs to this URL.
    useEffect(() => { if (fromHistory) window.location.reload(); }, [fromHistory]);
    if (fromHistory) return <LoadingState message="Lagi buka tulisanmu..." />;

    return <JournalEditor key={session} userId={userId} onCreated={handleCreated} />;
}
