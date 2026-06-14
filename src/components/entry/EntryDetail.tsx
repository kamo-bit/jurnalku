import Link from "next/link";
import { Edit2, Calendar, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PrivacyToggle } from "@/components/entry/PrivacyToggle";
import { DeleteEntryDialog } from "@/components/entry/DeleteEntryDialog";

interface EntryDetailProps {
    entry: {
        id: string;
        title: string | null;
        content: string;
        privacyStatus: "LOCKED" | "UNLOCKED";
        createdAt: Date | string;
        updatedAt: Date | string;
        tags: Array<{ name: string }>;
    };
    friendCount: number;
}

function formatDate(date: Date | string) {
    const d = new Date(date);
    return d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

function formatTime(date: Date | string) {
    const d = new Date(date);
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function isSameMinute(a: Date | string, b: Date | string) {
    const da = new Date(a).getTime();
    const db = new Date(b).getTime();
    return Math.abs(da - db) < 60_000;
}

export function EntryDetail({ entry, friendCount }: EntryDetailProps) {
    const hasBeenEdited = !isSameMinute(entry.createdAt, entry.updatedAt);

    return (
        <article className="w-full max-w-3xl mx-auto">
            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
                <PrivacyToggle
                    entryId={entry.id}
                    initialStatus={entry.privacyStatus}
                    friendCount={friendCount}
                />
                <div className="flex items-center gap-2">
                    <Link href={`/entry/${entry.id}/edit`}>
                        <Button variant="outline" size="sm" className="flex items-center gap-1.5">
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                        </Button>
                    </Link>
                    <DeleteEntryDialog entryId={entry.id} />
                </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl font-bold tracking-tight mb-4 leading-tight">
                {entry.title || <span className="text-muted-foreground italic">Tanpa Judul</span>}
            </h1>

            {/* Meta: dates */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-sm text-muted-foreground mb-5">
                <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Dibuat: {formatDate(entry.createdAt)}, {formatTime(entry.createdAt)}
                </span>
                {hasBeenEdited && (
                    <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        Diedit: {formatDate(entry.updatedAt)}, {formatTime(entry.updatedAt)}
                    </span>
                )}
            </div>

            {/* Tags */}
            {entry.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-6">
                    {entry.tags.map((t) => (
                        <Badge key={t.name} variant="secondary" className="text-xs">
                            #{t.name}
                        </Badge>
                    ))}
                </div>
            )}

            <Separator className="mb-8" />

            {/* Rich-text content rendered as HTML */}
            <div
                className="prose prose-sm sm:prose-base dark:prose-invert max-w-none
                           [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h1]:mt-6
                           [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-2 [&_h2]:mt-5
                           [&_p]:leading-relaxed [&_p]:mb-3
                           [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3
                           [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3
                           [&_li]:mb-1
                           [&_blockquote]:border-l-2 [&_blockquote]:border-border
                           [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground
                           [&_strong]:font-semibold"
                dangerouslySetInnerHTML={{ __html: entry.content || "<p>Tidak ada konten.</p>" }}
            />
        </article>
    );
}
