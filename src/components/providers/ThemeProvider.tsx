"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useThemeStore } from "@/hooks/useThemeStore";

export function ThemeProvider({ children, ...props }: React.ComponentProps<typeof NextThemesProvider>) {
    const { colorTheme } = useThemeStore();

    React.useEffect(() => {
        const root = document.documentElement;
        // Remove all theme classes first
        root.classList.remove("theme-violet", "theme-rose", "theme-blue");
        // Add the current color theme if it's not default
        if (colorTheme !== "default") {
            root.classList.add(colorTheme);
        }
    }, [colorTheme]);

    return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
