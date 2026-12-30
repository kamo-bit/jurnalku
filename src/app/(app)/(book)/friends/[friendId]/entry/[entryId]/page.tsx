import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFriendUnlockedEntryByIdAction } from "@/app/actions/journal";
import { FriendArticle } from "@/components/book/sheets/FriendArticle";
import { SheetHeader } from "@/components/book/sheets/Sheet";
import { requireUser } from "@/lib/auth/helpers";

export const metadata: Metadata = { title: "Tulisan teman - Jurnalku" };

export default async function FriendEntryPage({ params }: { params: Promise<{ friendId: string; entryId: string }> }) {
    await requireUser();
    const { friendId, entryId } = await params;
    const result = await getFriendUnlockedEntryByIdAction({ friendId, entryId });
    if (!result.ok) notFound();
    return <>
        <SheetHeader title="Tulisan teman" back={`/friends/${encodeURIComponent(friendId)}`} />
        <FriendArticle entry={result.data} />
    </>;
}
