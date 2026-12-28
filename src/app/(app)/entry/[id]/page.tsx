import { notFound } from "next/navigation";
import { getMyEntryWithTagsAction } from "@/app/actions/journal";
import { getMyFriends } from "@/app/actions/friendship";
import { EntryDetail } from "@/components/entry/EntryDetail";

interface EntryPageProps {
    params: Promise<{ id: string }>;
}

export default async function EntryPage({ params }: EntryPageProps) {
    const { id } = await params;

    const [entryRes, friendsRes] = await Promise.all([
        getMyEntryWithTagsAction(id),
        getMyFriends(),
    ]);

    if (!entryRes.ok) notFound();

    const entry = entryRes.data;
    const friendCount = friendsRes.ok && Array.isArray(friendsRes.data) ? friendsRes.data.length : 0;

    return (
        <div className="w-full py-2">
            <EntryDetail entry={entry} friendCount={friendCount} />
        </div>
    );
}
