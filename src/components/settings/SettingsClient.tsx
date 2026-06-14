"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, User, Key, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { updateUser, changePassword, deleteUser, signOut } from "@/lib/auth/client";

interface SettingsClientProps {
    initialName: string;
    email: string;
}

export function SettingsClient({ initialName, email }: SettingsClientProps) {
    const router = useRouter();
    
    const [name, setName] = useState(initialName);
    const [isUpdatingName, startUpdateName] = useTransition();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [isChangingPassword, startChangePassword] = useTransition();

    const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
    const [isDeleting, startDelete] = useTransition();

    const handleUpdateName = () => {
        if (!name.trim()) return;
        startUpdateName(async () => {
            const res = await updateUser({ name });
            if (res.error) {
                toast.error(res.error.message || "Gagal memperbarui profil");
            } else {
                toast.success("Profil berhasil diperbarui");
                router.refresh();
            }
        });
    };

    const handleChangePassword = () => {
        if (!currentPassword || newPassword.length < 8) {
            toast.error("Password baru minimal 8 karakter");
            return;
        }
        startChangePassword(async () => {
            const res = await changePassword({ newPassword, currentPassword, revokeOtherSessions: true });
            if (res.error) {
                toast.error(res.error.message || "Gagal mengubah password");
            } else {
                toast.success("Password berhasil diubah");
                setCurrentPassword("");
                setNewPassword("");
            }
        });
    };

    const handleDeleteAccount = () => {
        startDelete(async () => {
            // Note: Better Auth deleteUser might require different parameters or a server action depending on config.
            // Using standard client if available.
            try {
                const res = await deleteUser();
                if (res?.error) {
                    toast.error(res.error.message || "Gagal menghapus akun");
                    setConfirmDeleteOpen(false);
                } else {
                    toast.success("Akun berhasil dihapus");
                    await signOut();
                    router.push("/login");
                }
            } catch (e: unknown) {
                toast.error((e as Error).message || "Gagal menghapus akun");
                setConfirmDeleteOpen(false);
            }
        });
    };

    return (
        <div className="space-y-8 max-w-2xl">
            {/* Profil */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <User className="w-5 h-5 text-muted-foreground" />
                        <CardTitle>Profil</CardTitle>
                    </div>
                    <CardDescription>
                        Perbarui nama tampilan Anda.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Email</label>
                        <Input value={email} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">Email tidak dapat diubah.</p>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Nama Tampilan</label>
                        <Input 
                            value={name} 
                            onChange={(e) => setName(e.target.value)} 
                            placeholder="Nama Anda"
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button 
                        onClick={handleUpdateName} 
                        disabled={isUpdatingName || name === initialName || !name.trim()}
                        className="gap-2"
                    >
                        {isUpdatingName && <Loader2 className="w-4 h-4 animate-spin" />}
                        Simpan Perubahan
                    </Button>
                </CardFooter>
            </Card>

            {/* Password */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Key className="w-5 h-5 text-muted-foreground" />
                        <CardTitle>Ubah Password</CardTitle>
                    </div>
                    <CardDescription>
                        Pastikan akun Anda tetap aman dengan menggunakan password yang kuat.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Password Saat Ini</label>
                        <Input 
                            type="password" 
                            value={currentPassword} 
                            onChange={(e) => setCurrentPassword(e.target.value)} 
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium">Password Baru</label>
                        <Input 
                            type="password" 
                            value={newPassword} 
                            onChange={(e) => setNewPassword(e.target.value)} 
                            placeholder="Minimal 8 karakter"
                        />
                    </div>
                </CardContent>
                <CardFooter>
                    <Button 
                        onClick={handleChangePassword} 
                        disabled={isChangingPassword || !currentPassword || newPassword.length < 8}
                        className="gap-2"
                    >
                        {isChangingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                        Perbarui Password
                    </Button>
                </CardFooter>
            </Card>

            {/* Danger Zone */}
            <Card className="border-destructive/20 shadow-sm">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Trash2 className="w-5 h-5 text-destructive" />
                        <CardTitle className="text-destructive">Zona Berbahaya</CardTitle>
                    </div>
                    <CardDescription>
                        Hapus akun dan semua jurnal Anda secara permanen.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        Tindakan ini tidak dapat dibatalkan. Semua data jurnal, teman, dan pengaturan Anda akan dihapus selamanya.
                    </p>
                </CardContent>
                <CardFooter>
                    <Button 
                        variant="destructive" 
                        onClick={() => setConfirmDeleteOpen(true)}
                    >
                        Hapus Akun
                    </Button>
                </CardFooter>
            </Card>

            <ConfirmDialog 
                open={confirmDeleteOpen} 
                onOpenChange={setConfirmDeleteOpen}
                title="Hapus Akun Permanen?"
                description="Tindakan ini akan menghapus seluruh data Anda dari Jurnalku. Anda tidak akan bisa mengembalikannya. Apakah Anda benar-benar yakin?"
                confirmText="Ya, Hapus Akun Saya"
                destructive
                onConfirm={handleDeleteAccount}
                loading={isDeleting}
            />
        </div>
    );
}
