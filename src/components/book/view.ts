export type StartView = "buku" | "daftar";

const KEY = "jurnalku_view";

/** What opens first on this device: the book on the desk or the plain list. */
export function getStartView(): StartView {
    try {
        return localStorage.getItem(KEY) === "daftar" ? "daftar" : "buku";
    } catch {
        return "buku";
    }
}

export function setStartView(view: StartView): boolean {
    try {
        localStorage.setItem(KEY, view);
        dispatchEvent(new Event(KEY));
        return true;
    } catch {
        return false;
    }
}

export function subscribeStartView(changed: () => void) {
    addEventListener(KEY, changed);
    return () => removeEventListener(KEY, changed);
}
