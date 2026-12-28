import Link from "next/link";
import { ArrowLeft, PenLine, Clock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PrivacyToggle } from "@/components/entry/PrivacyToggle";
import { DeleteEntryDialog } from "@/components/entry/DeleteEntryDialog";
import { LocalDate } from "@/components/shared/LocalDate";

interface EntryDetailProps {
    entry: { id: string; title: string | null; content: string; privacyStatus: "LOCKED" | "UNLOCKED"; createdAt: Date | string; updatedAt: Date | string; tags: { name: string }[]; };
    friendCount: number;
}
function formatDate(value: Date | string) {
    return <LocalDate value={value} />;
}
export function EntryDetail({ entry, friendCount }: EntryDetailProps) {
    const edited = Math.abs(new Date(entry.updatedAt).getTime() - new Date(entry.createdAt).getTime()) > 60000;
    return <div className="mx-auto max-w-[880px]">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground"><ArrowLeft className="size-4" />Jurnalmu</Link>
            <div className="flex items-center gap-1"><Link href={"/entry/" + entry.id + "/edit"} className={buttonVariants({ variant: "outline", size: "sm" })}><PenLine className="size-4" />Edit tulisan</Link><DeleteEntryDialog entryId={entry.id} /></div>
        </div>
        <article className="surface px-5 py-7 sm:px-10 sm:py-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><time className="text-xs text-muted-foreground" dateTime={new Date(entry.createdAt).toISOString()}>{formatDate(entry.createdAt)}</time><PrivacyToggle entryId={entry.id} initialStatus={entry.privacyStatus} friendCount={friendCount} /></div>
            <h1 className="break-words text-[1.8rem] leading-tight font-semibold tracking-[-0.035em] sm:text-[2.3rem]">{entry.title || "Belum ada judul"}</h1>
            {entry.tags.length > 0 && <div className="mt-5 flex flex-wrap gap-2">{entry.tags.map(tag => <span key={tag.name} className="rounded-md bg-muted px-2.5 py-1 text-xs text-muted-foreground">#{tag.name}</span>)}</div>}
            <div className="reading-content mt-8 border-t pt-7" dangerouslySetInnerHTML={{ __html: entry.content || "<p>Ceritanya belum ditulis.</p>" }} />
            {edited && <p className="mt-10 flex items-center gap-2 border-t pt-5 text-xs text-muted-foreground"><Clock className="size-3.5" />Terakhir diedit {formatDate(entry.updatedAt)}</p>}
        </article>
    </div>;
}
