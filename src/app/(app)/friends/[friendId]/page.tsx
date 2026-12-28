import Link from "next/link";
import { notFound } from "next/navigation";
import { getFriendUnlockedEntriesAction } from "@/app/actions/journal";
import { getMyReadableAuthors } from "@/app/actions/friendship";
import { PageHeader } from "@/components/layout/PageHeader";
import { FriendTimelineClient } from "@/components/friends/FriendTimelineClient";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/helpers";

export default async function FriendJournalPage({ params, searchParams }: { params: Promise<{ friendId: string }>; searchParams: Promise<{ page?: string }> }) {
    await requireUser();
    const { friendId } = await params;
    const requested = (await searchParams).page;
    const page = requested === undefined ? 1 : Number(requested);
    if (!Number.isInteger(page) || page < 1 || page > 10000) notFound();
    const [entriesRes, authorsRes] = await Promise.all([getFriendUnlockedEntriesAction({ friendId, page }), getMyReadableAuthors()]);
    const author = authorsRes.ok ? authorsRes.data.find(item => item.id === friendId) : undefined;
    if (!entriesRes.ok || !author) notFound();
    const next = entriesRes.data.length === 20 && page < 10000 ? await getFriendUnlockedEntriesAction({ friendId, page: page + 1 }) : null;
    return <div className="w-full">
        <Link href="/friends" className="mb-4 inline-flex min-h-11 items-center text-sm text-muted-foreground">Kembali ke teman</Link>
        <PageHeader title={"Jurnal " + author.name} description="Cerita yang temanmu bagikan buat kamu. Tulisan privat tetap cuma bisa dibaca pemiliknya." />
        <FriendTimelineClient entries={entriesRes.data} friendId={friendId} />
        {(page > 1 || next?.ok && next.data.length > 0) && <nav aria-label="Halaman jurnal teman" className="mt-5 flex max-w-3xl flex-wrap items-center gap-3">
            {page > 1 && <Link className={buttonVariants({ variant: "outline" })} href={"/friends/" + friendId + "?page=" + (page - 1)}>Lebih baru</Link>}
            <span className="text-sm text-muted-foreground">Halaman {page}</span>
            {next?.ok && next.data.length > 0 && <Link className={buttonVariants({ variant: "outline" })} href={"/friends/" + friendId + "?page=" + (page + 1)}>Lebih lama</Link>}
        </nav>}
    </div>;
}
