"use client";

import { useState, useTransition } from "react";
import { UserX, BookOpen } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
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
    const [isPending, startTransition] = useTransition();

    const handleRemove = () => {
        startTransition(async () => {
            const res = await removeFriendAction({ friendshipId: friend.friendshipId });
            if (res.ok) {
                toast.success(`${friend.inviteeName} dihapus dari daftar teman.`);
                onRemoved(friend.friendshipId);
            } else {
                toast.error(res.error || "Gagal menghapus teman.");
            }
            setConfirmOpen(false);
        });
    };

    return (
        <>
            <Card className="hover:shadow-sm transition-shadow">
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
                        <Link href={`/friends/${friend.inviteeId}`}>
                            <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground">
                                <BookOpen className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Jurnal</span>
                            </Button>
                        </Link>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setConfirmOpen(true)}
                        >
                            <UserX className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Hapus</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Hapus Teman?"
                description={`${friend.inviteeName} akan dihapus dari daftar teman Anda. Mereka tidak lagi bisa membaca jurnal yang Anda bagikan.`}
                confirmText="Hapus"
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
                title="Belum ada teman"
                description="Undang teman menggunakan tombol di atas untuk mulai berbagi jurnal."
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
