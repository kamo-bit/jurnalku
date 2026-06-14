"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { X, Tag, CheckCircle, AlertCircle, Loader2, Lock, CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TiptapEditor } from "@/components/editor/TiptapEditor";
import { useEditorStore } from "@/stores/editorStore";
import { createEntryAction, updateEntryAction } from "@/app/actions/journal";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

interface JournalEditorProps {
    /** For edit mode — pass the existing entry */
    initialData?: {
        id: string;
        title: string;
        content: string;
        tags: string[];
        createdAt?: Date | string;
    };
}

function SaveStatusIndicator({ status }: { status: string }) {
    if (status === "idle") return null;
    return (
        <div className={cn(
            "flex items-center gap-1.5 text-sm transition-all",
            status === "saving" && "text-muted-foreground",
            status === "saved" && "text-emerald-600",
            status === "error" && "text-destructive"
        )}>
            {status === "saving" && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            {status === "saved" && <CheckCircle className="w-3.5 h-3.5" />}
            {status === "error" && <AlertCircle className="w-3.5 h-3.5" />}
            {status === "saving" && "Menyimpan..."}
            {status === "saved" && "Tersimpan"}
            {status === "error" && "Gagal menyimpan"}
        </div>
    );
}

export function JournalEditor({ initialData }: JournalEditorProps) {
    const router = useRouter();
    const isEditMode = !!initialData;

    const [title, setTitle] = useState(initialData?.title ?? "");
    const [content, setContent] = useState(initialData?.content ?? "");
    const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
    const [tagInput, setTagInput] = useState("");
    const [tagError, setTagError] = useState("");
    const [date, setDate] = useState<Date>(
        initialData?.createdAt ? new Date(initialData.createdAt) : new Date()
    );

    // The entry ID is set after first create so autosave on subsequent saves can use updateEntryAction
    const [entryId, setEntryId] = useState<string | undefined>(initialData?.id);

    const { saveStatus, setSaveStatus, saveDraftToLocal, clearDraftFromLocal, loadDraftFromLocal } = useEditorStore();

    // draft key for localStorage
    const draftKey = isEditMode ? `edit_${initialData.id}` : "new";

    // On mount, check for a saved draft (only relevant for "new" mode)
    useEffect(() => {
        if (!isEditMode) {
            const draft = loadDraftFromLocal(draftKey);
            if (draft && (draft.title || draft.content)) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setTitle(draft.title);
                setContent(draft.content);
                setTags(draft.tags);
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const saveRef = useRef<{
        title: string;
        content: string;
        tags: string[];
        entryId?: string;
        date: Date;
    }>({ title, content, tags, entryId, date });

    // Keep ref up-to-date
    useEffect(() => {
        saveRef.current = { title, content, tags, entryId, date };
    }, [title, content, tags, entryId, date]);

    const performSave = useCallback(async () => {
        const { title, content, tags, entryId, date } = saveRef.current;
        // don't save if empty
        if (!content && !title) return;

        setSaveStatus("saving");

        try {
            let res;
            if (entryId) {
                // update existing entry
                res = await updateEntryAction({ entryId, title, content, tags, createdAt: date.toISOString() });
            } else {
                // create new entry – backend always sets LOCKED
                res = await createEntryAction({ title, content, tags, createdAt: date.toISOString() });
                if (res.ok && res.data && "id" in res.data) {
                    const newId = (res.data as { id: string }).id;
                    setEntryId(newId);
                    saveRef.current.entryId = newId;
                    // Redirect to edit URL without reloading
                    router.replace(`/entry/${newId}/edit`);
                }
            }

            if (res?.ok) {
                setSaveStatus("saved");
                clearDraftFromLocal(draftKey);
            } else {
                throw new Error((res as { ok: false; error: string }).error);
            }
        } catch (err) {
            console.error("Autosave failed:", err);
            setSaveStatus("error");
            // fallback: save draft to localStorage
            saveDraftToLocal(draftKey, {
                entryId,
                title: saveRef.current.title,
                content: saveRef.current.content,
                tags: saveRef.current.tags,
            });
        }
    }, [setSaveStatus, clearDraftFromLocal, saveDraftToLocal, draftKey, router]);

    // Debounced autosave: 3 seconds after user stops typing
    const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    useEffect(() => {
        if (!title && !content) return;
        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(() => {
            performSave();
        }, 3000);
        return () => {
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
        };
    }, [title, content, tags, performSave]);

    // Interval autosave: every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            if (title || content) {
                performSave();
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [performSave, title, content]);

    // Tag input handling
    const addTag = (raw: string) => {
        const normalized = raw.trim().toLowerCase();
        if (!normalized) return;
        if (normalized.length > 30) {
            setTagError("Tag maksimal 30 karakter.");
            return;
        }
        if (tags.length >= 10) {
            setTagError("Maksimal 10 tag.");
            return;
        }
        if (tags.includes(normalized)) {
            setTagError("Tag sudah ada.");
            return;
        }
        setTagError("");
        setTags(prev => [...prev, normalized]);
        setTagInput("");
    };

    const removeTag = (tag: string) => {
        setTags(prev => prev.filter(t => t !== tag));
    };

    const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            addTag(tagInput);
        }
        if (e.key === "Backspace" && !tagInput && tags.length > 0) {
            removeTag(tags[tags.length - 1]);
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto space-y-6">
            {/* Header bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Popover>
                        <PopoverTrigger render={
                            <Button
                                variant={"outline"}
                                className={cn(
                                    "w-[240px] justify-start text-left font-normal",
                                    !date && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {date ? format(date, "PPP", { locale: idLocale }) : <span>Pilih Tanggal</span>}
                            </Button>
                        } />
                        <PopoverContent className="w-auto p-0" align="start">
                            <CalendarComponent
                                mode="single"
                                selected={date}
                                onSelect={(d) => d && setDate(d)}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                    <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Privat</span>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <SaveStatusIndicator status={saveStatus} />
                    <Button
                        size="sm"
                        onClick={() => performSave()}
                        disabled={saveStatus === "saving"}
                    >
                        Simpan
                    </Button>
                </div>
            </div>

            {/* Title */}
            <Input
                placeholder="Judul entri (opsional)"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="text-2xl font-semibold border-0 border-b rounded-none px-0 pb-3 focus-visible:ring-0 shadow-none placeholder:text-muted-foreground/50 h-auto"
            />

            {/* Content editor */}
            <TiptapEditor
                content={content}
                onChange={setContent}
                placeholder="Tulis apa yang kamu rasakan hari ini..."
            />

            {/* Tags */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                    <Tag className="w-3.5 h-3.5" />
                    <span>Tag ({tags.length}/10)</span>
                </div>

                <div className="flex flex-wrap gap-1.5 p-2 border rounded-lg min-h-[42px] bg-background focus-within:ring-2 focus-within:ring-ring">
                    {tags.map(tag => (
                        <Badge
                            key={tag}
                            variant="secondary"
                            className="flex items-center gap-1 pr-1"
                        >
                            #{tag}
                            <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                className="ml-0.5 rounded-full hover:bg-muted-foreground/20 p-0.5"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </Badge>
                    ))}
                    <input
                        type="text"
                        placeholder={tags.length < 10 ? "Tambah tag, tekan Enter..." : ""}
                        value={tagInput}
                        onChange={e => { setTagInput(e.target.value); setTagError(""); }}
                        onKeyDown={handleTagKeyDown}
                        onBlur={() => { if (tagInput) addTag(tagInput); }}
                        disabled={tags.length >= 10}
                        className="flex-1 min-w-[120px] outline-none bg-transparent text-sm placeholder:text-muted-foreground/50"
                    />
                </div>
                {tagError && <p className="text-xs text-destructive">{tagError}</p>}
            </div>
        </div>
    );
}
