"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Palette, Monitor } from "lucide-react";
import { useThemeStore, ColorTheme } from "@/hooks/useThemeStore";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const colorThemes: { name: string; value: ColorTheme; hex: string }[] = [
    { name: "Jernih", value: "default", hex: "#345e4c" },
    { name: "Ungu", value: "theme-violet", hex: "#8b5cf6" },
    { name: "Pink", value: "theme-rose", hex: "#f43f5e" },
    { name: "Biru", value: "theme-blue", hex: "#3b82f6" },
];

export function ThemeCustomizer({ trigger }: { trigger?: React.ReactElement }) {
    const { theme, setTheme } = useTheme();
    const { colorTheme, setColorTheme } = useThemeStore();
    const mounted = React.useSyncExternalStore(() => () => {}, () => true, () => false);

    if (!mounted) {
        return null; // Prevent hydration mismatch
    }

    return (
        <Dialog>
            <DialogTrigger render={
                trigger || (
                    <Button variant="outline" size="sm" className="gap-2">
                        <Palette className="w-4 h-4" />
                        Atur tampilan
                    </Button>
                )
            } />
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Nyaman versi kamu</DialogTitle>
                    <DialogDescription>
                        Pilih mode dan warna yang paling kamu suka.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-6 py-4">
                    {/* Dark Mode Toggle */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-medium leading-none">Mode tampilan</h4>
                        <div className="flex gap-2">
                            <Button
                                variant={theme === "light" ? "default" : "outline"}
                                className="flex-1 gap-2"
                                onClick={() => setTheme("light")}
                            >
                                <Sun className="w-4 h-4" />
                                Terang
                            </Button>
                            <Button
                                variant={theme === "dark" ? "default" : "outline"}
                                className="flex-1 gap-2"
                                onClick={() => setTheme("dark")}
                            >
                                <Moon className="w-4 h-4" />
                                Gelap
                            </Button>
                            <Button
                                variant={theme === "system" ? "default" : "outline"}
                                className="flex-1 gap-2"
                                onClick={() => setTheme("system")}
                            >
                                <Monitor className="w-4 h-4" />
                                Sistem
                            </Button>
                        </div>
                    </div>

                    {/* Color Theme Toggle */}
                    <div className="space-y-3">
                        <h4 className="text-sm font-medium leading-none">Warna pilihanmu</h4>
                        <div className="flex flex-wrap gap-3">
                            {colorThemes.map((c) => (
                                <button
                                    key={c.value}
                                    aria-pressed={colorTheme === c.value}
                                    onClick={() => setColorTheme(c.value)}
                                    className={`
                                        flex flex-col items-center justify-center gap-2 p-2 rounded-lg border-2 transition-all
                                        ${colorTheme === c.value ? "border-primary bg-primary/5" : "border-transparent hover:bg-muted"}
                                    `}
                                >
                                    <div 
                                        className="w-8 h-8 rounded-full shadow-sm border border-black/10 dark:border-white/10"
                                        style={{ backgroundColor: c.hex }}
                                    />
                                    <span className="text-xs font-medium">{c.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
