"use client";
import Link from "next/link";
import { BookOpen, ArrowRight, Users } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { LocalDate } from "@/components/shared/LocalDate";
import { htmlToText } from "@/lib/plain-text";

export interface FriendEntry { id: string; title: string | null; content: string; createdAt: Date | string; tags?: { id: string; name: string }[]; }
export function FriendTimelineClient({ entries, friendId }: { entries: FriendEntry[]; friendId: string }) {
    if (!entries.length) return <div className="surface max-w-3xl"><EmptyState icon={BookOpen} title="Belum ada cerita yang dibagikan" description="Kalau temanmu sudah berbagi cerita, kamu bisa baca di sini." /></div>;
    return <div className="surface max-w-3xl divide-y">{entries.map(entry => <article key={entry.id} className="p-5 sm:p-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><time dateTime={new Date(entry.createdAt).toISOString()} className="text-xs text-muted-foreground"><LocalDate value={entry.createdAt} /></time><span className="privacy-badge privacy-badge-shared"><Users className="size-3" />Dibagikan buatmu</span></div>
        <Link href={"/friends/" + friendId + "/entry/" + entry.id} className="block rounded-sm"><h2 className="break-words text-xl font-semibold tracking-tight">{entry.title || "Belum ada judul"}</h2><p className="mt-3 line-clamp-3 break-words text-sm leading-7 text-muted-foreground">{htmlToText(entry.content)}</p><span className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary">Baca tulisan<ArrowRight className="size-4" /></span></Link>
        {!!entry.tags?.length && <div className="mt-2 flex flex-wrap gap-2">{entry.tags.map(tag => <span key={tag.id} className="rounded bg-muted px-2 py-1 text-xs text-muted-foreground">#{tag.name}</span>)}</div>}
    </article>)}</div>;
}
