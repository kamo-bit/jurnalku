"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, LayoutDashboard, PenLine, Users, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { authClient } from "@/lib/auth/client";
import { ThemeCustomizer } from "@/components/layout/ThemeCustomizer";

const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Tulis", href: "/entry/new", icon: PenLine },
    { name: "Teman", href: "/friends", icon: Users },
    { name: "Pengaturan", href: "/settings", icon: Settings },
];

function NavLinks({ pathname, setOpen, handleLogout }: { pathname: string, setOpen: (o: boolean) => void, handleLogout: () => void }) {
    return (
        <nav className="flex flex-col gap-2 p-4 h-full">
            <div className="mb-8 px-2">
                <h1 className="text-2xl font-bold tracking-tight">Jurnalku</h1>
                <p className="text-sm text-muted-foreground mt-1">Ruang personalmu.</p>
            </div>
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
                            isActive 
                            ? "bg-primary text-primary-foreground" 
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                    >
                        <Icon className="h-4 w-4" />
                        {item.name}
                    </Link>
                );
            })}
            <div className="mt-auto pt-4 flex flex-col gap-2">
                <ThemeCustomizer trigger={
                    <Button variant="ghost" className="w-full justify-start gap-3 text-muted-foreground hover:text-foreground">
                        <Settings className="h-4 w-4" />
                        Tampilan
                    </Button>
                } />
                <Button 
                    variant="ghost" 
                    className="w-full justify-start gap-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    onClick={handleLogout}
                >
                    <LogOut className="h-4 w-4" />
                    Keluar
                </Button>
            </div>
        </nav>
    );
}

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [open, setOpen] = React.useState(false);

    const handleLogout = async () => {
        await authClient.signOut({
            fetchOptions: {
                onSuccess: () => {
                    window.location.href = "/login";
                }
            }
        });
    };

    return (
        <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr] bg-background">
            {/* Desktop Sidebar */}
            <div className="hidden border-r backdrop-blur-xl bg-background/80 md:block relative z-10">
                <div className="flex h-full max-h-screen flex-col gap-2 sticky top-0">
                    <NavLinks pathname={pathname} setOpen={setOpen} handleLogout={handleLogout} />
                </div>
            </div>

            <div className="flex flex-col w-full min-w-0 relative">
                {/* Mobile Header & Nav */}
                <header className="flex h-14 items-center gap-4 border-b backdrop-blur-xl bg-background/80 px-4 lg:h-[60px] lg:px-6 md:hidden sticky top-0 z-20">
                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger render={<Button variant="outline" size="icon" className="shrink-0 md:hidden" />}>
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Toggle navigation menu</span>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[280px] p-0">
                            <NavLinks pathname={pathname} setOpen={setOpen} handleLogout={handleLogout} />
                        </SheetContent>
                    </Sheet>
                    <div className="w-full flex-1">
                        <span className="font-semibold text-lg">Jurnalku</span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-8 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}
