import Link from "next/link";
import { getMyFriends, getPendingInvites, getMyReadableAuthors } from "@/app/actions/friendship";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { FriendsList } from "@/components/friends/FriendsList";
import { PendingInvitesList } from "@/components/friends/PendingInvitesList";
import { InviteButton } from "@/components/friends/InviteModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { requireUser } from "@/lib/auth/helpers";

export default async function FriendsPage() {
    await requireUser();
    const [friendsRes, pendingRes, authorsRes] = await Promise.all([getMyFriends(), getPendingInvites(), getMyReadableAuthors()]);
    if (!friendsRes.ok || !pendingRes.ok || !authorsRes.ok) return <EmptyState title="Daftar teman belum kebuka" description="Coba muat ulang halaman ini, ya." />;
    const friends = friendsRes.data, pending = pendingRes.data, authors = authorsRes.data;
    return <div className="w-full">
        <PageHeader title="Teman cerita" description="Ajak orang terdekat baca ceritamu, atau mampir ke jurnal teman yang mengundangmu." action={<InviteButton />} />
        <Tabs defaultValue="friends" className="w-full max-w-4xl">
            <TabsList className="mb-6 h-auto min-h-11 max-w-full flex-wrap">
                <TabsTrigger value="friends" className="min-h-10">Pembaca ({friends.length})</TabsTrigger>
                <TabsTrigger value="reading" className="min-h-10">Jurnal teman ({authors.length})</TabsTrigger>
                <TabsTrigger value="pending" className="min-h-10">Undangan ({pending.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="friends"><div className="surface overflow-hidden"><div className="border-b px-5 py-4 text-sm text-muted-foreground">Mereka bisa baca tulisan berstatus Dibagikan. Tulisan privat tetap cuma buat kamu.</div><FriendsList key={friends.map(friend => friend.friendshipId).join(",")} initialFriends={friends} /></div></TabsContent>
            <TabsContent value="reading"><div className="surface divide-y overflow-hidden">{authors.length ? authors.map(author => <Link key={author.id} href={"/friends/" + author.id} className="flex min-h-20 items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/40"><BookOpen className="size-5 shrink-0 text-primary" /><div className="min-w-0 flex-1"><h2 className="break-words font-medium">{author.name}</h2><p className="mt-1 truncate text-sm text-muted-foreground">{author.email}</p></div><ArrowUpRight className="size-4 shrink-0 text-muted-foreground" /><span className="sr-only">Baca jurnal</span></Link>) : <EmptyState title="Belum ada jurnal teman di sini" description="Terima undangan dari teman dulu, ya. Setelah itu, jurnal mereka muncul di sini." />}</div></TabsContent>
            <TabsContent value="pending"><div className="surface overflow-hidden"><PendingInvitesList key={pending.map(invite => invite.id).join(",")} initialInvites={pending} /></div></TabsContent>
        </Tabs>
    </div>;
}
