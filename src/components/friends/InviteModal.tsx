"use client";

import { useState, useTransition, useCallback } from "react";
import { UserPlus, Copy, Mail, Check, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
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
    const [generatedLink, setGeneratedLink] = useState("");
    const [copied, setCopied] = useState(false);
    const [isGenerating, startGenerate] = useTransition();
    const [isSending, startSend] = useTransition();

    const handleGenerateLink = () => {
        startGenerate(async () => {
            const res = await createInviteLinkAction({ email: email || undefined });
            if (res.ok) {
                setGeneratedLink(res.data.url);
                toast.success("Link undangan berhasil dibuat!");
            } else {
                toast.error(res.error);
            }
        });
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(generatedLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast.success("Link disalin!");
    };

    const handleSendEmail = () => {
        if (!email) {
            toast.error("Masukkan email terlebih dahulu.");
            return;
        }
        startSend(async () => {
            const res = await sendInviteEmailAction({ email });
            if (res.ok) {
                toast.success(`Undangan dikirim ke ${email}`);
                setEmail("");
                setGeneratedLink("");
                onOpenChange(false);
            } else {
                toast.error(res.error);
            }
        });
    };

    const handleClose = useCallback(() => {
        setEmail("");
        setGeneratedLink("");
        setCopied(false);
        onOpenChange(false);
    }, [onOpenChange]);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Undang Teman</DialogTitle>
                    <DialogDescription>
                        Buat link undangan atau kirim email langsung. Link berlaku 72 jam dan hanya bisa dipakai sekali.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Email input */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Email (opsional)</label>
                        <Input
                            type="email"
                            placeholder="teman@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>

                    {/* Generate link */}
                    <Button
                        variant="outline"
                        className="w-full gap-2"
                        onClick={handleGenerateLink}
                        disabled={isGenerating}
                    >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ExternalLink className="w-4 h-4" />}
                        Buat Link Undangan
                    </Button>

                    {/* Generated link display */}
                    {generatedLink && (
                        <div className="flex items-center gap-2 p-2 bg-muted/50 border rounded-lg">
                            <span className="flex-1 text-xs text-muted-foreground truncate font-mono">
                                {generatedLink}
                            </span>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="shrink-0 h-7 w-7"
                                onClick={handleCopy}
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
                        disabled={!email || isSending}
                        className="gap-2"
                    >
                        {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                        Kirim via Email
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
                Undang Teman
            </Button>
            <InviteModal open={open} onOpenChange={setOpen} />
        </>
    );
}
