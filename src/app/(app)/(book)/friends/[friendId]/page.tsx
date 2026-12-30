import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getMyReadableAuthors } from "@/app/actions/friendship";
import { getFriendUnlockedEntriesAction } from "@/app/actions/journal";
import { FriendArticle } from "@/components/book/sheets/FriendArticle";
import { SheetHeader } from "@/components/book/sheets/Sheet";
import { requireUser } from "@/lib/auth/helpers";

export const metadata: Metadata = { title: "Jurnal teman - Jurnalku" };

const PAGE_SIZE = 20;
const LAST_PAGE = 10000;

export default async function FriendJournalPage({ params, searchParams }: { params: Promise<{ friendId: string }>; searchParams: Promise<{ page?: string }> }) {
    await requireUser();
    const [{ friendId }, { page: requested }] = await Promise.all([params, searchParams]);
    const page = requested === undefined ? 1 : Number(requested);
    if (!Number.isInteger(page) || page < 1 || page > LAST_PAGE) notFound();
    const [entries, authors] = await Promise.all([getFriendUnlockedEntriesAction({ friendId, page }), getMyReadableAuthors()]);
    const author = authors.ok ? authors.data.find(item => item.id === friendId) : undefined;
    if (!entries.ok || !author) notFound();
    const next = entries.data.length === PAGE_SIZE && page < LAST_PAGE ? await getFriendUnlockedEntriesAction({ friendId, page: page + 1 }) : null;
    const older = !!next?.ok && next.data.length > 0;

    return <>
        <SheetHeader title={`Jurnal ${author.name}`} back="/friends" marker={page} />
        {!entries.data.length && <p className="redup">Belum ada tulisan yang dibagikan.</p>}
        {entries.data.map(entry => <FriendArticle key={entry.id} entry={entry} />)}
        {(page > 1 || older) && <nav className="tombolan" aria-label="Halaman jurnal teman">
            {page > 1 && <Link className="tombol" href={`?page=${page - 1}`}>Lebih baru</Link>}
            {older && <Link className="tombol" href={`?page=${page + 1}`}>Lebih lama</Link>}
        </nav>}
    </>;
}
