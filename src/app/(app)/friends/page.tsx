import { getMyFriends, getPendingInvites } from "@/app/actions/friendship";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Clock } from "lucide-react";
import { FriendsList } from "@/components/friends/FriendsList";
import { PendingInvitesList } from "@/components/friends/PendingInvitesList";
import { InviteButton } from "@/components/friends/InviteModal";

interface Friend {
    friendshipId: string;
    inviteeId: string;
    inviteeName: string;
    inviteeEmail: string;
    createdAt: Date | string;
}

interface PendingInvite {
    id: string;
    token: string;
    inviteeEmail: string | null;
    expiresAt: Date | string;
    createdAt: Date | string;
}

export default async function FriendsPage() {
    const [friendsRes, pendingRes] = await Promise.all([
        getMyFriends(),
        getPendingInvites(),
    ]);

    const friends = (friendsRes.ok ? friendsRes.data : []) as Friend[];
    const pending = (pendingRes.ok ? pendingRes.data : []) as PendingInvite[];

    return (
        <div className="w-full">
            <PageHeader
                title="Teman"
                description="Kelola siapa saja yang bisa membaca jurnal Anda."
                action={<InviteButton />}
            />

            <Tabs defaultValue="friends" className="w-full max-w-2xl">
                <TabsList className="mb-6">
                    <TabsTrigger value="friends" className="gap-2">
                        <Users className="w-4 h-4" />
                        Teman Saya
                        {friends.length > 0 && (
                            <span className="ml-1 text-xs bg-primary text-primary-foreground rounded-full px-1.5 py-0.5 leading-none">
                                {friends.length}
                            </span>
                        )}
                    </TabsTrigger>
                    <TabsTrigger value="pending" className="gap-2">
                        <Clock className="w-4 h-4" />
                        Undangan Tertunda
                        {pending.length > 0 && (
                            <span className="ml-1 text-xs bg-amber-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                                {pending.length}
                            </span>
                        )}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="friends">
                    <FriendsList initialFriends={friends} />
                </TabsContent>

                <TabsContent value="pending">
                    <PendingInvitesList initialInvites={pending} />
                </TabsContent>
            </Tabs>
        </div>
    );
}
