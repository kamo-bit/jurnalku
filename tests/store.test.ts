import test from "node:test";
import assert from "node:assert/strict";
import * as nodeModule from "node:module";
import type { BookEntry } from "../src/lib/contracts/journal";

// In the browser the server actions are remote calls. This test only reads, so an empty stand-in is enough.
type Resolve = (specifier: string, context: object) => object;
const { registerHooks } = nodeModule as unknown as { registerHooks(hooks: { resolve(specifier: string, context: object, next: Resolve): object }): void };
registerHooks({
  resolve: (specifier, context, next) => specifier.endsWith("/app/actions/journal")
    ? next(new URL("./no-actions.ts", import.meta.url).href, context)
    : next(specifier, context),
});

const ZONES = ["Asia/Jakarta", "Pacific/Kiritimati", "Pacific/Pago_Pago", "America/New_York", "America/St_Johns", "Asia/Kolkata", "UTC"];

/** Just enough of a browser for the store, which never touches the page itself. */
function fakeBrowser(rows: BookEntry[]) {
  const asked: string[] = [];
  Object.assign(globalThis, {
    location: { search: "" }, matchMedia: () => ({ matches: false }), addEventListener() {}, BroadcastChannel: undefined,
    document: { addEventListener() {}, hidden: false },
    localStorage: { length: 0, key: () => null, getItem: () => null, setItem() {}, removeItem() {} },
    // Answers like /api/journal: from is included, to is not, newest first, two entries a page.
    fetch: async (address: string) => {
      asked.push(address);
      const url = new URL(address, "http://localhost");
      if (url.pathname.endsWith("/index")) return Response.json({ entries: rows.map(row => [row.id, row.createdAt, row.updatedAt]) });
      const ids = url.searchParams.getAll("id"), from = url.searchParams.get("from"), to = url.searchParams.get("to");
      const found = rows.filter(row => ids.length ? ids.includes(row.id) : (!from || row.createdAt >= Date.parse(from)) && (!to || row.createdAt < Date.parse(to))).sort((a, b) => b.createdAt - a.createdAt);
      const start = Number(url.searchParams.get("cursor") ?? 0);
      return Response.json({ entries: found.slice(start, start + 2), next: start + 2 < found.length ? String(start + 2) : null });
    },
  });
  return asked;
}

test("Every entry lands in the book of its own local year", async t => {
  const before = process.env.TZ;
  t.after(() => { if (before === undefined) delete process.env.TZ; else process.env.TZ = before; });
  fakeBrowser([]);
  const { JournalStore } = await import("../src/components/book/store");
  const { perbaruiHari, tahunIni } = await import("../src/components/book/engine/alat");

  for (const zone of ZONES) await t.test(zone, async () => {
    process.env.TZ = zone;
    perbaruiHari();
    const year = tahunIni();
    const moments: [string, Date][] = [
      ["this year, first minute", new Date(year, 0, 1, 0, 0, 30)],
      ["last year, last minute", new Date(year - 1, 11, 31, 23, 59, 30)],
      ["last year, first minute", new Date(year - 1, 0, 1, 0, 0, 30)],
      ["last year, summer", new Date(year - 1, 6, 1, 0, 30)],
      ["two years ago, last minute", new Date(year - 2, 11, 31, 23, 59, 59)],
    ];
    const asked = fakeBrowser(moments.map(([id, date]) => ({ id, createdAt: +date, updatedAt: 1000, title: id, content: "<p>Isi</p>", tags: [], shared: false }) as BookEntry));
    const store = new JournalStore("tester", { changed() {}, saveState() {}, conflict() {}, signedOut() {} });
    try {
      await store.start();
      assert.deepEqual(store.entriesOf(year).map(entry => entry.id), ["this year, first minute"], "the first view has this year and nothing else");
      assert.deepEqual(store.years(), [year - 2, year - 1, year]);
      assert.equal(store.countOf(year - 1), 3, "counts are right before the entries arrive");
      assert.equal(store.complete, false);
      await store.loadRest();
      assert.equal(store.complete, true);
      for (const [id, date] of moments) {
        assert.ok(store.entriesOf(date.getFullYear()).some(entry => entry.id === id), `${id} is in the right book`);
        assert.equal(store.yearOf(id), date.getFullYear());
      }
      assert.equal(store.all().length, moments.length, "nothing is missing or double");
      assert.ok(store.daysOf(year - 1).has(11 * 40 + 31) && store.daysOf(year - 1).has(1), "the calendar marks the local days");
      const requests = asked.length;
      await store.ensureYear(year - 1);
      assert.equal(asked.length, requests, "a loaded book is not read again");
    } finally { store.close(); }
  });
});

test("Search matches the text a reader sees, not markup", async () => {
  fakeBrowser([]);
  const { cocok, plain } = await import("../src/components/book/engine/alat");
  const entries = [
    ["Formatted", "<p>Hello <strong>world</strong></p>", []],
    ["Ampersand", "<p>coffee &amp; tea</p>", []],
    ["Split word", "<p>un<em>believ</em>able</p><p>next line</p>", ["travel"]],
    ["50% done", "<p>progress_note</p>", []],
  ].map(([title, html, tags]) => ({ title, html, tags }));
  const titles = (search: string) => entries.filter(entry => cocok(entry, search)).map(entry => entry.title);
  for (const markup of ["strong", "amp;", "<p>"]) assert.deepEqual(titles(markup), []);
  assert.deepEqual(titles("HELLO WORLD"), ["Formatted"]);
  assert.deepEqual(titles("coffee & tea"), ["Ampersand"]);
  assert.deepEqual(titles(" unbelievable next "), ["Split word"]);
  assert.deepEqual(titles("travel"), ["Split word"]);
  assert.deepEqual(titles("%"), ["50% done"]);
  assert.deepEqual(titles("_"), ["50% done"]);
  assert.equal(plain('<h2>A</h2><p>un<strong>brok</strong>en&nbsp;<a href="https://example.test">link</a></p><p>&amp;lt; &lt;b&gt;</p>'), "A unbroken link &lt; <b>");
});
