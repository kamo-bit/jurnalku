import { createEntryAction, deleteEntryAction, togglePrivacyAction, updateEntryAction } from "@/app/actions/journal";
import type { BookEntry, BookIndex, BookPage } from "@/lib/contracts/journal";
import { clearDraft, listDrafts, loadDraft, reconcileDraft, saveDraft, type DraftData } from "@/lib/draft";
import { dariServer, hariIni, plain, rapikan, samaHari, tahunIni, terbaru, tulisanKosong } from "./engine/alat";

export interface Entry {
    id: string;
    date: Date;
    title: string;
    html: string;
    tags: string[];
    shared: boolean;
    /** The version stored in the account; null while the account does not have this entry yet. */
    version: number | null;
}

export type SaveState = "saving" | "saved" | "unsaved";
export interface Conflict { entry: Entry; theirs: Entry | null }
export interface Memory { e: Entry; tahun: number; sebut: string }

interface Hooks {
    /** Entries or the index changed for another reason than the user's own typing. */
    changed(): void;
    saveState(state: SaveState, entryId: string, message?: string): void;
    conflict(conflict: Conflict): void;
    signedOut(): void;
}

interface Pending {
    revision: number;
    queued: boolean;
    blocked: boolean;
    timer?: ReturnType<typeof setTimeout>;
}

const DAY = 864e5;
const SAVE_DELAY = 3000;
const RETRY_DELAYS = [5000, 15000, 60000];
const EMPTY: Entry[] = [];

class SignedOut extends Error {}
export const isSignedOut = (error: unknown) => error instanceof SignedOut;

async function read<T>(path: string, signal: AbortSignal): Promise<T> {
    const response = await fetch("/api/journal/" + path, { signal, headers: { accept: "application/json" } });
    if (response.status === 401) throw new SignedOut();
    if (!response.ok) throw new Error(`Reading ${path} failed with ${response.status}`);
    return response.json();
}

const toEntry = (row: BookEntry): Entry => ({
    id: row.id, date: new Date(row.createdAt), title: row.title, html: dariServer(row.content), tags: row.tags, shared: row.shared, version: row.updatedAt,
});

// crypto.randomUUID only exists on https and localhost, but the app is also opened over a home network.
export function newId(): string {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = bytes[6] & 0x0f | 0x40;
    bytes[8] = bytes[8] & 0x3f | 0x80;
    return Array.from(bytes, (byte, i) => ([4, 6, 8, 10].includes(i) ? "-" : "") + byte.toString(16).padStart(2, "0")).join("");
}

/**
 * All entries of one account, in memory. Typing goes to a draft on this device first and to the
 * account shortly after; an entry only counts as saved once the server has answered.
 */
export class JournalStore {
    private entries = new Map<string, Entry>();
    private index = new Map<string, [createdAt: number, version: number]>();
    private pending = new Map<string, Pending>();
    private loadedYears = new Set<number>();
    private yearLoads = new Map<number, Promise<void>>();
    /** Moment of the last own save per entry, so an older index can never undo it. */
    private savedAt = new Map<string, number>();
    private clock = 0;
    private views = new Map<string, unknown>();
    private chain: Promise<unknown> = Promise.resolve();
    private failures = 0;
    private retry?: ReturnType<typeof setTimeout>;
    private lastSync = 0;
    private loadingRest = false;
    private closing = new AbortController();
    private channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("jurnalku");
    /** While the user is writing, changes from elsewhere wait: the page on screen is based on the current version. */
    hold = false;
    /** Drafts that came back when the book was opened. */
    restored = 0;

    constructor(readonly userId: string, private hooks: Hooks) {
        const { signal } = this.closing;
        addEventListener("online", () => { this.failures = 0; void this.flush(); void this.sync(); }, { signal });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden) void this.flush();
            else if (Date.now() - this.lastSync > 10000) void this.sync();
        }, { signal });
        this.channel?.addEventListener("message", event => { if (event.data === this.userId) void this.sync(); }, { signal });
    }

    close() {
        this.closing.abort();
        this.channel?.close();
        clearTimeout(this.retry);
        for (const item of this.pending.values()) clearTimeout(item.timer);
    }

    /* ---------- Views, computed once per change ---------- */

    private view<T>(name: string, compute: () => T): T {
        if (!this.views.has(name)) this.views.set(name, compute());
        return this.views.get(name) as T;
    }
    private touch() { this.views.clear(); }
    /** A new day started, so "today" and the note from an earlier year have to be looked up again. */
    newDay() { this.touch(); }

    get(id: string | undefined): Entry | undefined { return id ? this.entries.get(id) : undefined; }

    entriesOf(year: number): Entry[] {
        const byYear = this.view("byYear", () => {
            const map = new Map<number, Entry[]>();
            for (const entry of [...this.entries.values()].sort((a, b) => -terbaru(a, b))) {
                const key = entry.date.getFullYear();
                if (map.has(key)) map.get(key)!.push(entry);
                else map.set(key, [entry]);
            }
            return map;
        });
        return byYear.get(year) ?? EMPTY;
    }

    /** Everything loaded so far, newest first. */
    all(): Entry[] { return this.view("all", () => [...this.entries.values()].filter(entry => entry.version !== null || !tulisanKosong(entry)).sort(terbaru)); }

    /** Days with entries per year, from the index, so they are right before the entries themselves arrive. */
    private days() {
        return this.view("days", () => {
            const years = new Map<number, Map<number, number>>();
            const add = (date: Date) => {
                const year = date.getFullYear(), day = date.getMonth() * 40 + date.getDate();
                if (!years.has(year)) years.set(year, new Map());
                years.get(year)!.set(day, (years.get(year)!.get(day) ?? 0) + 1);
            };
            for (const entry of this.all()) add(entry.date);
            for (const [id, [createdAt]] of this.index) if (!this.entries.has(id)) add(new Date(createdAt));
            return years;
        });
    }
    daysOf(year: number): Map<number, number> { return this.days().get(year) ?? new Map(); }
    countOf(year: number): number { return [...this.daysOf(year).values()].reduce((sum, count) => sum + count, 0); }
    years(): number[] { return this.view("years", () => [...new Set([tahunIni(), ...this.days().keys()])].sort((a, b) => a - b)); }
    /** Undefined when the account has no such entry. */
    yearOf(id: string): number | undefined {
        const date = this.entries.get(id)?.date ?? (this.index.has(id) ? new Date(this.index.get(id)![0]) : undefined);
        return date?.getFullYear();
    }
    isEmpty(): boolean { return !this.index.size && !this.all().length; }
    isLoaded(year: number): boolean { return this.loadedYears.has(year) || !this.daysOf(year).size; }
    get complete(): boolean { return this.years().every(year => this.isLoaded(year)); }

    /** Which entry from an earlier year is closest to today, at most ten days off. */
    private findMemory() {
        const today = hariIni();
        const best = new Map<number, { id: string; off: number }>();
        const consider = (id: string, date: Date) => {
            const year = date.getFullYear();
            if (year >= today.getFullYear()) return;
            const day = new Date(year, date.getMonth(), date.getDate());
            const off = Math.round(Math.abs(+day - +new Date(year, today.getMonth(), today.getDate())) / DAY);
            const found = best.get(year);
            if (off <= 10 && (!found || off < found.off)) best.set(year, { id, off });
        };
        for (const entry of this.all()) if (!tulisanKosong(entry)) consider(entry.id, entry.date);
        for (const [id, [createdAt]] of this.index) if (!this.entries.has(id)) consider(id, new Date(createdAt));
        const [year] = [...best.keys()].sort((a, b) => b - a);
        return year === undefined ? null : { year, ...best.get(year)! };
    }
    memory(): Memory | null {
        return this.view("memory", () => {
            const found = this.findMemory(), entry = this.get(found?.id);
            if (!found || !entry || tulisanKosong(entry)) return null;
            const ago = tahunIni() - found.year;
            const span = ago === 1 ? "setahun lalu" : `${ago} tahun lalu`;
            return { e: entry, tahun: found.year, sebut: found.off ? `Kira-kira ${span}` : span[0].toUpperCase() + span.slice(1) };
        });
    }

    /* ---------- Loading ---------- */

    private url(params: Record<string, string | null>) {
        return "entries?" + new URLSearchParams(Object.entries(params).filter((pair): pair is [string, string] => pair[1] !== null));
    }
    private async readRange(from: Date | null, to: Date | null) {
        const rows: BookEntry[] = [];
        let cursor: string | null = null;
        do {
            const page: BookPage = await read(this.url({ from: from && from.toISOString(), to: to && to.toISOString(), cursor }), this.closing.signal);
            rows.push(...page.entries);
            cursor = page.next;
        } while (cursor);
        return rows;
    }
    private async readIds(ids: string[]) {
        const rows: BookEntry[] = [];
        for (let i = 0; i < ids.length; i += 100) {
            const query = new URLSearchParams(ids.slice(i, i + 100).map(id => ["id", id]));
            rows.push(...(await read<BookPage>("entries?" + query, this.closing.signal)).entries);
        }
        return rows;
    }
    private merge(rows: BookEntry[]) {
        for (const row of rows) {
            const own = this.entries.get(row.id);
            if (this.pending.has(row.id) || own && (own.version ?? 0) >= row.updatedAt) continue;
            if (own) Object.assign(own, toEntry(row));
            else this.entries.set(row.id, toEntry(row));
            this.index.set(row.id, [row.createdAt, row.updatedAt]);
        }
        this.touch();
    }

    /** The index, this year, and the note from an earlier year: everything the first view shows. */
    async start() {
        const year = tahunIni();
        const [index, rows] = await Promise.all([read<BookIndex>("index", this.closing.signal), this.readRange(new Date(year, 0, 1), null)]);
        this.index = new Map(index.entries.map(([id, createdAt, version]) => [id, [createdAt, version]]));
        this.lastSync = Date.now();
        this.merge(rows);
        for (const loaded of new Set([year, ...rows.map(row => new Date(row.createdAt).getFullYear())])) this.loadedYears.add(loaded);
        this.touch();
        const wanted = new Set(listDrafts(this.userId).filter(id => this.index.has(id)));
        const memory = this.findMemory();
        if (memory) wanted.add(memory.id);
        const missing = [...wanted].filter(id => !this.entries.has(id));
        if (missing.length) this.merge(await this.readIds(missing));
        this.restoreDrafts();
    }

    /** Resolves once every entry of that year is in memory. */
    ensureYear(year: number): Promise<void> {
        if (this.isLoaded(year)) return Promise.resolve();
        let load = this.yearLoads.get(year);
        if (!load) {
            load = this.readRange(new Date(year, 0, 1), new Date(year + 1, 0, 1)).then(rows => {
                this.loadedYears.add(year);
                this.merge(rows);
            }).finally(() => this.yearLoads.delete(year));
            this.yearLoads.set(year, load);
        }
        return load;
    }

    /** The other books, newest first, while the user is already reading. */
    async loadRest() {
        if (this.loadingRest) return;
        this.loadingRest = true;
        try { await this.loadYears(); } finally { this.loadingRest = false; }
    }
    private async loadYears() {
        let failed = 0;
        for (;;) {
            const next = this.years().filter(year => !this.isLoaded(year)).at(-1);
            if (next === undefined || this.closing.signal.aborted) return;
            try {
                await this.ensureYear(next);
                failed = 0;
                this.hooks.changed();
            } catch (error) {
                if (this.closing.signal.aborted || error instanceof SignedOut) return;
                await new Promise(done => setTimeout(done, RETRY_DELAYS[Math.min(failed++, RETRY_DELAYS.length - 1)]));
            }
        }
    }

    /** Bring in what changed on another device or in another tab. */
    async sync() {
        if (this.hold || !this.index.size && !this.lastSync) return;
        const began = ++this.clock;
        this.lastSync = Date.now();
        try {
            const { entries } = await read<BookIndex>("index", this.closing.signal);
            const known = (id: string) => (this.savedAt.get(id) ?? 0) > began;
            const next = new Map<string, [number, number]>(entries.map(([id, createdAt, version]) => [id, [createdAt, version]]));
            const stale: string[] = [];
            for (const [id, [createdAt, version]] of next) {
                const own = this.entries.get(id);
                if (known(id) || this.pending.has(id)) continue;
                if (own ? own.version !== version : this.loadedYears.has(new Date(createdAt).getFullYear())) stale.push(id);
            }
            const rows = stale.length ? await this.readIds(stale) : [];
            if (this.hold) return;
            let changed = rows.length > 0 || next.size !== this.index.size;
            for (const [id, row] of this.index) if (known(id) || this.pending.has(id)) next.set(id, row);
            for (const [id, entry] of this.entries) {
                if (next.has(id) || entry.version === null || this.pending.has(id) || known(id)) continue;
                this.entries.delete(id);
                changed = true;
            }
            this.index = next;
            this.merge(rows);
            if (changed) { this.hooks.changed(); void this.loadRest(); }
        } catch (error) {
            // Reading again later is enough; anything unsaved has its own message.
            if (error instanceof SignedOut && this.pending.size) this.hooks.signedOut();
        }
    }

    /* ---------- Drafts ---------- */

    private draftKey(id: string) { return `${this.userId}_${id}`; }
    private storeDraft(entry: Entry) {
        return saveDraft(this.draftKey(entry.id), {
            title: entry.title, content: entry.html, tags: entry.tags, createdAt: entry.date.toISOString(),
            baseUpdatedAt: entry.version === null ? undefined : new Date(entry.version).toISOString(), isNew: entry.version === null,
        });
    }
    private apply(entry: Entry, draft: DraftData) {
        Object.assign(entry, { title: draft.title.trim(), html: rapikan(draft.content), tags: draft.tags, date: draft.createdAt ? new Date(draft.createdAt) : entry.date });
    }
    private restoreDrafts() {
        for (const id of listDrafts(this.userId)) {
            const draft = loadDraft(this.draftKey(id));
            const blank = !draft || !draft.title.trim() && !plain(draft.content);
            const own = this.entries.get(id);
            if (!draft || this.pending.has(id)) continue;
            if (own) {
                const saved = { title: own.title, content: rapikan(own.html), tags: own.tags, createdAt: own.date, updatedAt: new Date(own.version ?? 0) };
                const decision = reconcileDraft({ ...draft, content: rapikan(draft.content) }, saved);
                if (decision === "discard") { clearDraft(this.draftKey(id)); continue; }
                const theirs = { ...own };
                this.apply(own, draft);
                this.restored++;
                if (decision === "restore") this.enqueue(own);
                else this.block(own, theirs);
            } else if (blank) clearDraft(this.draftKey(id));
            else {
                const old = id === "new";
                const entry: Entry = { id: old ? newId() : id, date: new Date(), title: "", html: "", tags: [], shared: false, version: null };
                this.apply(entry, draft);
                this.entries.set(entry.id, entry);
                this.restored++;
                // A draft of an entry that the account no longer has: it was deleted somewhere else.
                if (!old && !draft.isNew) { this.block(entry, null); continue; }
                if (this.storeDraft(entry) && old) clearDraft(this.draftKey(id));
                this.enqueue(entry);
            }
        }
        this.touch();
    }

    /* ---------- Writing ---------- */

    add(fields: Partial<Entry> = {}): Entry {
        const entry: Entry = { id: newId(), date: new Date(), title: "", html: "", tags: [], shared: false, version: null, ...fields };
        this.entries.set(entry.id, entry);
        this.touch();
        return entry;
    }

    /** Keep a change on this device now and send it to the account after a short pause. False: the device refused. */
    record(entry: Entry): boolean {
        this.touch();
        if (entry.version === null && tulisanKosong(entry)) return true;
        const stored = this.storeDraft(entry);
        const item = this.pending.get(entry.id) ?? { revision: 0, queued: false, blocked: false };
        item.revision++;
        this.pending.set(entry.id, item);
        clearTimeout(item.timer);
        item.timer = setTimeout(() => void this.send(entry.id), SAVE_DELAY);
        this.hooks.saveState(item.blocked ? "unsaved" : "saving", entry.id);
        return stored;
    }
    private enqueue(entry: Entry) {
        this.pending.set(entry.id, { revision: 1, queued: false, blocked: false });
        void this.send(entry.id);
    }

    get unsaved(): number { return this.pending.size; }
    isPending(id: string) { return this.pending.has(id); }

    /** Send everything that is still waiting, without the pause. */
    async flush(): Promise<boolean> {
        await Promise.all([...this.pending.keys()].map(id => this.send(id)));
        return !this.pending.size;
    }

    dropBlank() {
        for (const entry of this.entries.values()) if (entry.version === null && tulisanKosong(entry) && !this.pending.has(entry.id)) this.entries.delete(entry.id);
        this.touch();
    }

    // One request at a time, in the order the user made the changes.
    private serial<T>(job: () => Promise<T>): Promise<T> {
        const run = this.chain.then(job, job);
        this.chain = run.catch(() => undefined);
        return run;
    }

    private send(id: string): Promise<void> {
        const item = this.pending.get(id);
        if (!item || item.queued || item.blocked) return Promise.resolve();
        clearTimeout(item.timer);
        item.queued = true;
        return this.serial(async () => { item.queued = false; await this.push(id); });
    }

    private async push(id: string): Promise<void> {
        const entry = this.entries.get(id), item = this.pending.get(id);
        if (!entry || !item || item.blocked || this.closing.signal.aborted) return;
        const { revision } = item;
        this.hooks.saveState("saving", id);
        const fields = { title: entry.title, content: entry.html, tags: entry.tags, createdAt: entry.date.toISOString() };
        let result;
        try {
            result = entry.version === null
                ? await createEntryAction({ ...fields, id })
                : await updateEntryAction({ ...fields, entryId: id, baseUpdatedAt: new Date(entry.version) });
        } catch {
            return this.failed(id);
        }
        if (!result.ok) {
            if (result.code === "SIGNED_OUT") { this.hooks.saveState("unsaved", id); return this.hooks.signedOut(); }
            if (result.code === "CONFLICT" || result.code === "NOT_FOUND") return this.findTheirs(entry);
            return this.failed(id, result.error);
        }
        this.failures = 0;
        this.saved(entry, result.data.updatedAt);
        const existed = "existed" in result.data && result.data.existed;
        if (item.revision !== revision || existed) {
            // Typed on while saving, or an earlier attempt had arrived after all: send the current text too.
            this.storeDraft(entry);
            if (existed) return this.push(id);
            clearTimeout(item.timer);
            item.timer = setTimeout(() => void this.send(id), SAVE_DELAY);
            return;
        }
        this.settle(id);
    }
    private saved(entry: Entry, updatedAt: Date) {
        entry.version = +new Date(updatedAt);
        this.savedAt.set(entry.id, ++this.clock);
        this.index.set(entry.id, [+entry.date, entry.version]);
        this.touch();
    }
    private settle(id: string) {
        clearTimeout(this.pending.get(id)?.timer);
        this.pending.delete(id);
        clearDraft(this.draftKey(id));
        this.hooks.saveState("saved", id);
        this.channel?.postMessage(this.userId);
    }
    private failed(id: string, message?: string) {
        this.hooks.saveState("unsaved", id, message);
        clearTimeout(this.retry);
        this.retry = setTimeout(() => void this.flush(), RETRY_DELAYS[Math.min(this.failures++, RETRY_DELAYS.length - 1)]);
    }

    /* ---------- The same entry changed somewhere else ---------- */

    private async findTheirs(entry: Entry) {
        let rows: BookEntry[];
        try {
            rows = await this.readIds([entry.id]);
        } catch {
            return this.failed(entry.id);
        }
        const theirs = rows.length ? toEntry(rows[0]) : null;
        const same = theirs && theirs.title === entry.title && rapikan(theirs.html) === rapikan(entry.html)
            && [...theirs.tags].sort().join() === [...entry.tags].sort().join() && samaHari(theirs.date, entry.date);
        if (!same) return this.block(entry, theirs);
        Object.assign(entry, theirs);
        this.saved(entry, new Date(theirs.version!));
        this.settle(entry.id);
    }
    private block(entry: Entry, theirs: Entry | null) {
        const item = this.pending.get(entry.id) ?? { revision: 1, queued: false, blocked: true };
        clearTimeout(item.timer);
        item.blocked = true;
        this.pending.set(entry.id, item);
        this.hooks.saveState("unsaved", entry.id);
        this.hooks.conflict({ entry, theirs });
    }

    /** mine: replace theirs. theirs: drop the version on this device. both: keep theirs and add mine as its own entry. */
    async resolve({ entry, theirs }: Conflict, choice: "mine" | "theirs" | "both") {
        const mine = { ...entry };
        this.pending.delete(entry.id);
        clearDraft(this.draftKey(entry.id));
        if (choice === "mine" && theirs) {
            entry.version = theirs.version;
            entry.shared = theirs.shared;
            this.storeDraft(entry);
            this.enqueue(entry);
        } else {
            if (theirs) { Object.assign(entry, theirs); this.index.set(entry.id, [+theirs.date, theirs.version!]); }
            else { this.entries.delete(entry.id); this.index.delete(entry.id); }
            if (choice !== "theirs") {
                const copy = this.add({ ...mine, id: newId(), shared: false, version: null });
                this.storeDraft(copy);
                this.enqueue(copy);
            }
        }
        this.touch();
        this.hooks.changed();
        await this.chain;
    }

    /* ---------- Sharing and deleting ---------- */

    /** Null when it worked, otherwise what to tell the user. */
    async share(entry: Entry, shared: boolean): Promise<string | null> {
        const failure = shared ? "Belum bisa dibagikan. Cek koneksimu, lalu coba lagi." : "Belum bisa berhenti dibagikan. Cek koneksimu, lalu coba lagi.";
        await this.send(entry.id);
        await this.chain;
        if (entry.version === null || this.pending.get(entry.id)?.blocked) return failure;
        return this.serial(async () => {
            try {
                const result = await togglePrivacyAction({ entryId: entry.id, nextStatus: shared ? "UNLOCKED" : "LOCKED", baseUpdatedAt: new Date(entry.version!) });
                if (!result.ok) {
                    if (result.code === "SIGNED_OUT") this.hooks.signedOut();
                    if (result.code === "CONFLICT") return "Tulisan ini baru saja berubah di perangkat lain. Tutup dulu, lalu buka lagi.";
                    return result.code ? result.error : failure;
                }
                entry.shared = shared;
                this.saved(entry, result.data.updatedAt);
                if (this.pending.has(entry.id)) this.storeDraft(entry);
                this.channel?.postMessage(this.userId);
                return null;
            } catch {
                return failure;
            }
        });
    }

    async remove(entry: Entry): Promise<string | null> {
        const failure = "Belum bisa dihapus. Cek koneksimu, lalu coba lagi.";
        clearTimeout(this.pending.get(entry.id)?.timer);
        await this.chain;
        if (entry.version !== null) {
            const error = await this.serial(async () => {
                try {
                    const result = await deleteEntryAction({ entryId: entry.id });
                    if (result.ok || result.code === "NOT_FOUND") return null;
                    if (result.code === "SIGNED_OUT") this.hooks.signedOut();
                    return result.code ? result.error : failure;
                } catch {
                    return failure;
                }
            });
            if (error) return error;
        }
        this.pending.delete(entry.id);
        clearDraft(this.draftKey(entry.id));
        this.savedAt.delete(entry.id);
        this.entries.delete(entry.id);
        this.index.delete(entry.id);
        this.touch();
        this.channel?.postMessage(this.userId);
        return null;
    }
}
