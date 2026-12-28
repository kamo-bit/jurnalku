"use client";

import { useState, useTransition } from "react";
import { UserX } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { removeFriendAction } from "@/app/actions/friendship";
import { EmptyState } from "@/components/shared/EmptyState";

interface Friend {
    friendshipId: string;
    inviteeId: string;
    inviteeName: string;
    inviteeEmail: string;
    createdAt: Date | string;
}

function initials(name: string) {
    return name
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase() ?? "")
        .join("");
}

function FriendCard({
    friend,
    onRemoved,
}: {
    friend: Friend;
    onRemoved: (id: string) => void;
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleRemove = () => {
        startTransition(async () => {
            try {
            const res = await removeFriendAction({ friendshipId: friend.friendshipId });
            if (res.ok) {
                toast.success(`${friend.inviteeName} sudah nggak punya akses ke jurnalmu.`);
                onRemoved(friend.friendshipId);
                router.refresh();
            } else {
                toast.error(res.error || "Akses teman belum dicabut. Coba lagi, ya.");
            }
            setConfirmOpen(false);
            } catch { toast.error("Aksesnya belum dicabut. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    return (
        <>
            <Card className="rounded-none bg-transparent py-0 ring-0">
                <CardContent className="p-4 flex items-center gap-3">
                    <Avatar className="h-9 w-9 shrink-0">
                        <AvatarFallback className="text-sm bg-primary/10 text-primary font-medium">
                            {initials(friend.inviteeName)}
                        </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm leading-tight truncate">{friend.inviteeName}</p>
                        <p className="text-xs text-muted-foreground truncate">{friend.inviteeEmail}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                            variant="ghost"
                            aria-label={`Cabut akses ${friend.inviteeName}`}
                            size="sm"
                            className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setConfirmOpen(true)}
                        >
                            <UserX className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Cabut akses</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Cabut akses teman?"
                description={`${friend.inviteeName} nggak bisa lagi baca jurnalmu. Semua link undangan yang masih aktif juga akan dibatalkan, jadi link lama nggak bisa dipakai untuk masuk lagi.`}
                confirmText="Cabut akses"
                destructive
                onConfirm={handleRemove}
                loading={isPending}
            />
        </>
    );
}

export function FriendsList({ initialFriends }: { initialFriends: Friend[] }) {
    const [friends, setFriends] = useState(initialFriends);

    const handleRemoved = (id: string) => {
        setFriends((prev) => prev.filter((f) => f.friendshipId !== id));
    };

    if (friends.length === 0) {
        return (
            <EmptyState
                title="Mau ajak siapa baca ceritamu?"
                description="Undang orang yang kamu percaya. Mereka cuma bisa baca tulisan yang kamu pilih untuk dibagikan."
            />
        );
    }

    return (
        <div className="space-y-3">
            {friends.map((f) => (
                <FriendCard key={f.friendshipId} friend={f} onRemoved={handleRemoved} />
            ))}
        </div>
    );
}
