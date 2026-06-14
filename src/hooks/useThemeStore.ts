import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ColorTheme = "default" | "theme-violet" | "theme-rose" | "theme-blue";

interface ThemeState {
    colorTheme: ColorTheme;
    setColorTheme: (theme: ColorTheme) => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            colorTheme: "default",
            setColorTheme: (colorTheme) => set({ colorTheme }),
        }),
        {
            name: "jurnalku-color-theme",
        }
    )
);
