"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { X, Check, AlertCircle, Loader2, Lock, Users, CalendarDays, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TiptapEditor } from "@/components/editor/TiptapEditor";
import { useEditorStore } from "@/stores/editorStore";
import { createEntryAction, updateEntryAction } from "@/app/actions/journal";
import { reconcileDraft, type DraftData } from "@/lib/draft";
import { htmlToText } from "@/lib/plain-text";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

interface JournalEditorProps {
    userId: string;
    onCreated?: (entryId: string) => void;
    initialData?: { id: string; title: string; content: string; tags: string[]; createdAt: Date | string; updatedAt: Date | string; privacyStatus: "LOCKED" | "UNLOCKED"; };
}

export function JournalEditor({ initialData, userId, onCreated }: JournalEditorProps) {
    const [title, setTitle] = useState(initialData?.title ?? "");
    const [content, setContent] = useState(initialData?.content ?? "");
    const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
    const [tagInput, setTagInput] = useState("");
    const [tagError, setTagError] = useState("");
    const [date, setDate] = useState(() => initialData ? new Date(initialData.createdAt) : new Date());
    const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
    const [draftNotice, setDraftNotice] = useState(false);
    const [olderDraft, setOlderDraft] = useState<DraftData | null>(null);
    const [baseUpdatedAt, setBaseUpdatedAt] = useState(() => initialData && new Date(initialData.updatedAt).toISOString());
    const [localDraftSaved, setLocalDraftSaved] = useState(false);
    const { saveDraftToLocal, clearDraftFromLocal, loadDraftFromLocal } = useEditorStore();
    const entryId = useRef(initialData?.id);
    const draftKey = useCallback(() => userId + "_" + (entryId.current ?? "new"), [userId]);
    const saving = useRef(false);
    const mounted = useRef(false);
    const draftChecked = useRef(false);
    const snapshot = JSON.stringify({ title, content, tags, date: date.toISOString() });
    const savedSnapshot = useRef(snapshot);
    const [savedValue, setSavedValue] = useState(snapshot);
    const latest = useRef({ title, content, tags, date, snapshot, olderDraft });
    const dirty = snapshot !== savedValue;

    useEffect(() => { latest.current = { title, content, tags, date, snapshot, olderDraft }; }, [title, content, tags, date, snapshot, olderDraft]);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    const applyDraft = useCallback((draft: DraftData) => {
        setTitle(draft.title);
        setContent(draft.content);
        setTags(draft.tags);
        if (draft.createdAt) setDate(new Date(draft.createdAt));
        setDraftNotice(true);
    }, []);

    useEffect(() => {
        // Only the draft left by an earlier visit matters; later ones are this editor's own.
        if (draftChecked.current) return;
        draftChecked.current = true;
        const draft = loadDraftFromLocal(draftKey());
        if (!draft || (!draft.title && !draft.content)) return;
        const decision = initialData ? reconcileDraft(draft, initialData) : "restore";
        if (decision === "discard") clearDraftFromLocal(draftKey());
        // Hydrate the user's own local draft after browser storage becomes available.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        else if (decision === "restore") applyDraft(draft);
        else setOlderDraft(draft);
    }, [draftKey, loadDraftFromLocal, clearDraftFromLocal, initialData, applyDraft]);

    const performSave = useCallback(async () => {
        if (saving.current || latest.current.snapshot === savedSnapshot.current) return;
        if (!entryId.current && !latest.current.title.trim() && !htmlToText(latest.current.content)) return;
        saving.current = true;
        setStatus("saving");
        let created = false;
        try {
            do {
                const current = latest.current;
                if (entryId.current) {
                    const result = await updateEntryAction({ entryId: entryId.current, title: current.title, content: current.content, tags: current.tags, createdAt: current.date.toISOString() });
                    if (!result.ok) throw new Error(result.error);
                    setBaseUpdatedAt(result.data.updatedAt.toISOString());
                } else {
                    const result = await createEntryAction({ title: current.title, content: current.content || "<p></p>", tags: current.tags, createdAt: current.date.toISOString() });
                    if (!result.ok) throw new Error(result.error);
                    clearDraftFromLocal(draftKey());
                    entryId.current = result.data.id;
                    setBaseUpdatedAt(result.data.updatedAt.toISOString());
                    created = true;
                }
                savedSnapshot.current = current.snapshot;
                setSavedValue(current.snapshot);
            } while (latest.current.snapshot !== savedSnapshot.current);
            // Keep a draft from an earlier visit until the user has chosen what to do with it.
            if (!latest.current.olderDraft) clearDraftFromLocal(draftKey());
            setStatus("saved");
            setDraftNotice(false);
        } catch {
            setStatus("error");
        } finally { saving.current = false; }
        if (created && mounted.current && entryId.current) onCreated?.(entryId.current);
    }, [clearDraftFromLocal, draftKey, onCreated]);

    useEffect(() => {
        if (!dirty) return;
        if (!olderDraft) {
            const stored = saveDraftToLocal(draftKey(), { title, content, tags, createdAt: date.toISOString(), baseUpdatedAt });
            // Report whether the external browser storage actually accepted this snapshot.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLocalDraftSaved(stored);
        }
        const timer = setTimeout(() => void performSave(), 3000);
        return () => clearTimeout(timer);
    }, [snapshot, dirty, title, content, tags, date, olderDraft, baseUpdatedAt, draftKey, saveDraftToLocal, performSave]);

    useEffect(() => {
        const beforeUnload = (event: BeforeUnloadEvent) => {
            if (latest.current.snapshot !== savedSnapshot.current) { event.preventDefault(); event.returnValue = ""; }
        };
        window.addEventListener("beforeunload", beforeUnload);
        return () => window.removeEventListener("beforeunload", beforeUnload);
    }, []);

    const addTag = (raw: string) => {
        const tag = raw.trim().toLowerCase().replace(/^#/, "");
        if (!tag) return;
        if (tag.length > 30) { setTagError("Tiap tag maksimal 30 karakter, ya."); return; }
        if (tags.includes(tag)) { setTagError("Tag ini sudah ada."); return; }
        if (tags.length >= 10) { setTagError("Satu tulisan bisa punya maksimal 10 tag, ya."); return; }
        setTags(previous => [...previous, tag]); setTagInput(""); setTagError("");
    };
    const text = htmlToText(content);
    const words = text ? text.split(" ").length : 0;
    const shared = initialData?.privacyStatus === "UNLOCKED";

    return <div className="mx-auto max-w-[920px]">
        <Link href="/dashboard" className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Jurnalmu</Link>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div><h1 className="text-2xl font-semibold tracking-tight">{initialData ? "Edit tulisan" : "Tulisan baru"}</h1><p className="mt-1.5 text-sm text-muted-foreground">Tarik napas dulu. Terus, cerita aja.</p></div>
            <div className="flex items-center gap-3">
                <span role="status" aria-live="polite" className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    {status === "saving" ? <><Loader2 className="size-3.5 animate-spin" />Menyimpan...</> : status === "error" ? <><AlertCircle className="size-3.5 text-destructive" />Belum tersimpan</> : dirty ? "Ada perubahan" : status === "saved" ? <><Check className="size-3.5 text-primary" />Tersimpan</> : "Simpan otomatis"}
                </span>
                <Button onClick={() => void performSave()} disabled={status === "saving" || !dirty}><Check className="size-4" />Simpan</Button>
            </div>
        </div>
        {draftNotice && <p role="status" className="mb-4 rounded-lg bg-secondary px-4 py-3 text-sm text-secondary-foreground">Drafmu ketemu. Yuk, lanjutkan ceritanya.</p>}
        {olderDraft && <section aria-labelledby="older-draft-title" className="mb-4 rounded-lg bg-secondary p-4 text-sm text-secondary-foreground">
            <h2 id="older-draft-title" className="font-semibold">Ada draf lain di perangkat ini</h2>
            <p className="mt-1 leading-6">Isinya beda dari versi terakhir yang tersimpan di akunmu. Yang kamu lihat sekarang adalah versi tersimpan.</p>
            <p className="mt-3 line-clamp-3 break-words border-l-2 border-primary/40 pl-3 leading-6"><strong>{olderDraft.title || "Belum ada judul"}</strong> · {htmlToText(olderDraft.content) || "Ceritanya belum ditulis."}</p>
            <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => { applyDraft(olderDraft); setOlderDraft(null); }}>Ganti dengan draf ini</Button>
                <Button variant="ghost" size="sm" onClick={() => { clearDraftFromLocal(draftKey()); setOlderDraft(null); }}>Hapus draf</Button>
            </div>
        </section>}
        {status === "error" && <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm"><p>Tulisanmu belum tersimpan ke akun. {localDraftSaved ? "Drafnya sudah disimpan di perangkat ini." : "Draf juga belum bisa disimpan di perangkat ini. Salin dulu tulisanmu sebelum keluar dari halaman, ya."}</p><Button variant="outline" size="sm" onClick={() => void performSave()}>Coba simpan lagi</Button></div>}
        <div className="surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-7">
                <Popover><PopoverTrigger render={<Button variant="ghost" size="sm" className="-ml-2 gap-2 text-muted-foreground"><CalendarDays className="size-4" />{format(date, "d MMMM yyyy", { locale: idLocale })}</Button>} /><PopoverContent className="w-[320px] p-4" align="start"><Calendar locale={idLocale} mode="single" selected={date} onSelect={day => day && setDate(day)} /></PopoverContent></Popover>
                <span className={shared ? "privacy-badge privacy-badge-shared" : "privacy-badge"}>{shared ? <Users className="size-3.5" /> : <Lock className="size-3.5" />}{shared ? "Dibagikan ke teman" : "Hanya untukmu"}</span>
            </div>
            <div className="px-5 pt-7 sm:px-9 sm:pt-9">
                <label className="sr-only" htmlFor="entry-title">Judul jurnal</label>
                <textarea id="entry-title" maxLength={300} rows={1} value={title} onChange={event => setTitle(event.target.value.replace(/\n/g, " "))} placeholder="Kasih judul ceritamu..." className="w-full min-w-0 resize-none overflow-hidden rounded-sm bg-transparent text-[1.6rem] leading-tight font-semibold tracking-[-0.03em] text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground sm:text-[2rem]" />
            </div>
            <TiptapEditor content={content} onChange={setContent} placeholder="Lagi kepikiran apa hari ini?" />
            <div className="border-t px-5 py-5 sm:px-9">
                <label htmlFor="entry-tags" className="mb-3 block text-xs font-medium text-muted-foreground">Kasih tag biar gampang dicari</label>
                <div className="flex flex-wrap items-center gap-2">
                    {tags.map(tag => <span key={tag} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-muted pl-2.5 text-xs">#{tag}<button type="button" onClick={() => setTags(previous => previous.filter(item => item !== tag))} aria-label={"Hapus tag " + tag} className="flex size-9 items-center justify-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-3" /></button></span>)}
                    <input id="entry-tags" value={tagInput} disabled={tags.length >= 10} placeholder={tags.length >= 10 ? "Sudah 10 tag" : "+ Tambah tag"} onChange={event => { setTagInput(event.target.value); setTagError(""); }} onKeyDown={event => { if (event.key === "Enter" || event.key === ",") { event.preventDefault(); addTag(tagInput); } }} onBlur={() => addTag(tagInput)} aria-describedby={tagError ? "tag-error" : undefined} className="min-h-10 w-40 rounded-md bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground" />
                </div>
                {tagError && <p id="tag-error" role="alert" className="mt-2 text-xs text-destructive">{tagError}</p>}
            </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground"><span>Berhenti ngetik sebentar, tulisanmu otomatis disimpan.</span><span className="shrink-0 tabular-nums">{words} kata</span></div>
    </div>;
}
