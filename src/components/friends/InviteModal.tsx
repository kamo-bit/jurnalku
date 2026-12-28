"use client";

import { useState, useTransition, useCallback } from "react";
import { UserPlus, Copy, Mail, Check, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createInviteLinkAction, sendInviteEmailAction } from "@/app/actions/friendship";

export function InviteModal({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (o: boolean) => void;
}) {
    const [email, setEmail] = useState("");
    const router = useRouter();
    const [generatedLink, setGeneratedLink] = useState("");
    const [copied, setCopied] = useState(false);
    const [isGenerating, startGenerate] = useTransition();
    const [isSending, startSend] = useTransition();

    const handleGenerateLink = () => {
        startGenerate(async () => {
            try {
            const res = await createInviteLinkAction({ email: email || undefined });
            if (res.ok) {
                setGeneratedLink(res.data.url);
                toast.success("Link undanganmu siap!");
                router.refresh();
            } else {
                toast.error(res.error);
            }
            } catch { toast.error("Linknya belum jadi. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    const handleCopy = async () => {
        try {
        await navigator.clipboard.writeText(generatedLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast.success("Link sudah disalin!");
        } catch { toast.error("Linknya belum tersalin. Coba pilih teks linknya, lalu salin manual, ya."); }
    };

    const handleSendEmail = () => {
        if (!email) {
            toast.error("Isi email temanmu dulu, ya.");
            return;
        }
        startSend(async () => {
            try {
            const res = await sendInviteEmailAction({ email });
            if (res.ok) {
                toast.success(`Undangan dikirim ke ${email}`);
                setEmail("");
                setGeneratedLink("");
                onOpenChange(false);
                router.refresh();
            } else {
                toast.error(res.error);
            }
            } catch { toast.error("Emailnya belum terkirim. Cek internetmu, lalu coba lagi, ya."); }
        });
    };

    const handleClose = useCallback(() => {
        if (isGenerating || isSending) return;
        setEmail("");
        setGeneratedLink("");
        setCopied(false);
        onOpenChange(false);
    }, [onOpenChange, isGenerating, isSending]);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Undang teman</DialogTitle>
                    <DialogDescription>
                        Bikin link atau kirim undangan lewat email. Linknya berlaku 72 jam dan cuma bisa dipakai sekali.
                    </DialogDescription>
                </DialogHeader>

                <div className="min-w-0 space-y-4 py-2">
                    {/* Email input */}
                    <div className="space-y-1.5">
                        <label htmlFor="invite-email" className="text-sm font-medium">Email (opsional)</label>
                        <Input
                            type="email"
                            id="invite-email"
                            placeholder="teman@email.com"
                            value={email}
                            disabled={isGenerating || isSending}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <p className="text-xs leading-5 text-muted-foreground">Isi email supaya cuma pemilik email itu yang bisa terima undangannya. Kalau dikosongkan, siapa pun yang punya link bisa menerimanya sekali.</p>
                    </div>

                    {/* Generate link */}
                    <Button
                        variant="outline"
                        className="w-full gap-2"
                        onClick={handleGenerateLink}
                        disabled={isGenerating || isSending}
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
                        Bikin link undangan
                    </Button>

                    {/* Generated link display */}
                    {generatedLink && (
                        <div className="flex min-w-0 items-center gap-2 p-2 bg-muted/50 border rounded-lg">
                            <span className="min-w-0 flex-1 text-xs text-muted-foreground truncate font-mono">
                                {generatedLink}
                            </span>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="shrink-0 h-7 w-7"
                                onClick={handleCopy}
                                aria-label="Salin link undangan"
                            >
                                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </Button>
                        </div>
                    )}
                </div>

                <DialogFooter className="flex-col sm:flex-row gap-2">
                    <Button variant="outline" onClick={handleClose} className="sm:mr-auto">
                        Tutup
                    </Button>
                    <Button
                        onClick={handleSendEmail}
                        disabled={!email || isSending || isGenerating}
                        className="gap-2"
                    >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                        Kirim lewat email
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export function InviteButton() {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button onClick={() => setOpen(true)} className="gap-2">
                <UserPlus className="w-4 h-4" />
                Undang teman
            </Button>
            <InviteModal open={open} onOpenChange={setOpen} />
        </>
    );
}
