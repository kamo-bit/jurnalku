import { notFound } from "next/navigation";
import { getFriendUnlockedEntriesAction } from "@/app/actions/journal";
import { PageHeader } from "@/components/layout/PageHeader";
import { FriendTimelineClient, FriendEntry } from "@/components/friends/FriendTimelineClient";

export default async function FriendJournalPage({ params }: { params: Promise<{ friendId: string }> }) {
    const { friendId } = await params;
    
    const entriesRes = await getFriendUnlockedEntriesAction({ friendId, page: 1 });
    
    if (!entriesRes.ok) {
        if (entriesRes.error?.includes("Unauthorized")) {
            return (
                <div className="w-full text-center py-12">
                    <h2 className="text-xl font-bold mb-2">Akses Ditolak</h2>
                    <p className="text-muted-foreground">Anda tidak memiliki akses untuk membaca jurnal ini.</p>
                </div>
            );
        }
        notFound();
    }

    const entries = (entriesRes.data as FriendEntry[]) || [];

    return (
        <div className="w-full">
            <PageHeader 
                title="Jurnal Teman" 
                description="Membaca entri yang dibagikan secara privat kepada Anda."
            />
            
            <FriendTimelineClient entries={entries} />
        </div>
    );
}
