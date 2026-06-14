"use client";

import { useState, useTransition } from "react";
import { Lock, LockOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { togglePrivacyAction } from "@/app/actions/journal";
import { cn } from "@/lib/utils";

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
            ? `Entri ini akan dapat dibaca oleh ${friendCount} teman Anda. Lanjutkan?`
            : "Akses teman ke entri ini akan dicabut. Lanjutkan?";

    const handleConfirm = () => {
        startTransition(async () => {
            const res = await togglePrivacyAction({ entryId, nextStatus });
            if (res.ok) {
                setStatus(nextStatus);
                onToggled?.(nextStatus);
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
                        ? "text-amber-600 border-amber-200 bg-amber-50 hover:bg-amber-100 hover:text-amber-700"
                        : "text-emerald-600 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-700"
                )}
            >
                {isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : status === "LOCKED" ? (
                    <Lock className="w-3.5 h-3.5" />
                ) : (
                    <LockOpen className="w-3.5 h-3.5" />
                )}
                {status === "LOCKED" ? "Privat" : "Dibagikan ke Teman"}
            </Button>

            <ConfirmDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                title={status === "LOCKED" ? "Bagikan Entri?" : "Sembunyikan Entri?"}
                description={confirmMessage}
                confirmText={status === "LOCKED" ? "Bagikan" : "Sembunyikan"}
                onConfirm={handleConfirm}
                loading={isPending}
            />
        </>
    );
}
