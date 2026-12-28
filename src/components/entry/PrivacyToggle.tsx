"use client";

import { useState, useTransition } from "react";
import { Lock, LockOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { togglePrivacyAction } from "@/app/actions/journal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface PrivacyToggleProps {
    entryId: string;
    initialStatus: "LOCKED" | "UNLOCKED";
    friendCount?: number;
    onToggled?: (newStatus: "LOCKED" | "UNLOCKED") => void;
}

export function PrivacyToggle({ entryId, initialStatus, friendCount = 0, onToggled }: PrivacyToggleProps) {
    const [status, setStatus] = useState<"LOCKED" | "UNLOCKED">(initialStatus);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isPending, startTransition] = useTransition();

    const nextStatus: "LOCKED" | "UNLOCKED" = status === "LOCKED" ? "UNLOCKED" : "LOCKED";

    const confirmMessage =
        status === "LOCKED"
            ? `Tulisan ini akan bisa dibaca oleh ${friendCount} teman yang kamu undang. Mau bagikan?`
            : "Temanmu nggak bisa lagi baca tulisan ini. Jadikan privat?";

    const handleConfirm = () => {
        startTransition(async () => {
            const res = await togglePrivacyAction({ entryId, nextStatus });
            if (res.ok) {
                setStatus(nextStatus);
                onToggled?.(nextStatus);
            } else {
                toast.error("Status privasinya belum berubah. Coba lagi, ya.");
            }
            setDialogOpen(false);
        });
    };

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setDialogOpen(true)}
                disabled={isPending}
                className={cn(
                    "flex items-center gap-2 transition-colors",
                    status === "LOCKED"
                        ? "text-muted-foreground bg-muted border-transparent"
                        : "text-secondary-foreground bg-secondary border-transparent"
                )}
            >
                {isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : status === "LOCKED" ? (
                    <Lock className="w-3.5 h-3.5" />
                ) : (
                    <LockOpen className="w-3.5 h-3.5" />
                )}
                {status === "LOCKED" ? "Privat" : "Dibagikan ke teman"}
            </Button>

            <ConfirmDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                title={status === "LOCKED" ? "Bagikan tulisan ini?" : "Jadikan tulisan ini privat?"}
                description={confirmMessage}
                confirmText={status === "LOCKED" ? "Bagikan" : "Jadikan privat"}
                onConfirm={handleConfirm}
                loading={isPending}
            />
        </>
    );
}
