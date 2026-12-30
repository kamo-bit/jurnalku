"use client";

import { useTheme } from "next-themes";

/** The lamp in the photo changes the mood, just like the lamp in the room. */
export function Lamp() {
    const { resolvedTheme, setTheme } = useTheme();

    const press = async (event: React.MouseEvent<HTMLButtonElement>) => {
        const next = resolvedTheme === "dark" ? "light" : "dark";
        const photo = event.currentTarget.parentElement?.querySelector<HTMLImageElement>(next === "dark" ? ".malam" : ".sore");
        if (photo) {
            // The other photo has not been downloaded yet. Wait for it, but never longer than a moment.
            photo.loading = "eager";
            await Promise.race([photo.decode().catch(() => {}), new Promise(done => setTimeout(done, 1500))]);
        }
        if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(next);
        document.startViewTransition(() => {
            setTheme(next);
            return new Promise<void>(done => setTimeout(done, 60));
        });
    };

    return <button type="button" className="lampu" onClick={press}>
        <span className="sore">Nyalakan malam</span>
        <span className="malam">Matikan lampu, jadi sore</span>
    </button>;
}
