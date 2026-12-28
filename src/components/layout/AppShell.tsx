"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { BookOpen, PenLine, Users, Settings, LogOut, Palette, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authClient, useSession } from "@/lib/auth/client";
import { ThemeCustomizer } from "@/components/layout/ThemeCustomizer";
import { Brand } from "@/components/layout/Brand";
import { cn } from "@/lib/utils";

const navItems = [
    { name: "Jurnalmu", mobile: "Jurnal", href: "/dashboard", icon: BookOpen },
    { name: "Tulis cerita", mobile: "Tulis", href: "/entry/new", icon: PenLine },
    { name: "Teman", mobile: "Teman", href: "/friends", icon: Users },
    { name: "Pengaturan", mobile: "Akun", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();
    const name = session?.user.name || "Ruang pribadi";
    const isActive = (href: string) => pathname === href || (href === "/dashboard" ? pathname.startsWith("/entry/") && pathname !== "/entry/new" : pathname.startsWith(href + "/"));
    const handleLogout = async () => {
        try {
            const result = await authClient.signOut();
            if (result.error) throw new Error();
            router.replace("/login"); router.refresh();
        } catch { toast.error("Belum berhasil keluar. Cek internetmu, lalu coba lagi, ya."); }
    };

    return <div className="min-h-dvh lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
        <a href="#main-content" className="sr-only fixed top-3 left-3 z-50 rounded-lg bg-card p-3 focus:not-sr-only">Lewati ke konten</a>
        <aside className="sticky top-0 hidden h-dvh flex-col border-r bg-sidebar px-4 py-7 lg:flex">
            <div className="px-3"><Brand href="/dashboard" /></div>
            <nav aria-label="Navigasi utama" className="mt-11 space-y-1.5">
                {navItems.map(({ name, href, icon: Icon }) => <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={cn("flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors", isActive(href) ? "bg-card text-foreground shadow-[0_2px_6px_#18241908]" : "text-muted-foreground hover:bg-card/60 hover:text-foreground")}>
                    <Icon className={cn("size-[18px]", isActive(href) && "text-primary")} strokeWidth={1.7} />{name}
                    {isActive(href) && <span className="ml-auto size-1.5 rounded-full bg-primary" />}
                </Link>)}
            </nav>
            <div className="mt-auto space-y-4">
                <div className="px-3 py-4"><Lock className="mb-2 size-4 text-muted-foreground" /><p className="text-sm font-medium">Ruangmu buat cerita.</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Tulisan baru selalu privat. Cuma kamu yang bisa baca.</p></div>
                <div className="border-t pt-3">
                    <ThemeCustomizer trigger={<Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground"><Palette className="size-4" />Tampilan</Button>} />
                    <div className="mt-3 flex min-w-0 items-center gap-2.5 px-2">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground" aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
                        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{name}</p><p className="text-xs text-muted-foreground">Jurnal pribadi</p></div>
                        <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Keluar dari akun" title="Keluar"><LogOut className="size-4" /></Button>
                    </div>
                </div>
            </div>
        </aside>
        <div className="min-w-0">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-4 lg:hidden">
                <Brand href="/dashboard" />
                <div className="flex gap-1">
                    <ThemeCustomizer trigger={<Button variant="ghost" size="icon" aria-label="Atur tampilan"><Palette className="size-5" /></Button>} />
                    <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Keluar dari akun"><LogOut className="size-[18px]" /></Button>
                </div>
            </header>
            <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-[1440px] px-4 pt-7 pb-28 outline-none sm:px-7 lg:px-10 lg:pt-10 lg:pb-12 xl:px-12">{children}</main>
        </div>
        <nav aria-label="Navigasi seluler" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-card px-2 pt-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] lg:hidden">
            {navItems.map(({ mobile, href, icon: Icon }) => <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={cn("flex min-h-16 flex-col items-center justify-center gap-1 rounded-lg text-[11px] font-medium", isActive(href) ? "text-primary" : "text-muted-foreground")}><span className={cn("flex h-7 w-12 items-center justify-center rounded-lg", isActive(href) && "bg-secondary")}><Icon className="size-[19px]" strokeWidth={isActive(href) ? 2 : 1.7} /></span>{mobile}</Link>)}
        </nav>
    </div>;
}
