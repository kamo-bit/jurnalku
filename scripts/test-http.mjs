import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve, dirname, basename } from "node:path";
import { createServer } from "node:net";

const directory = await mkdtemp(join(tmpdir(), "jurnalku-http-"));
const listener = createServer();
await new Promise(done => listener.listen(0, "127.0.0.1", done));
const port = listener.address().port;
await new Promise(done => listener.close(done));
const base = "http://localhost:" + port;
const env = { ...process.env, TURSO_DATABASE_URL: "file:" + join(directory, "test.db").replaceAll("\\", "/"), TURSO_AUTH_TOKEN: "", BETTER_AUTH_URL: base, NEXT_PUBLIC_APP_URL: base, BETTER_AUTH_SECRET: "jurnalku-http-regression-only-secret-of-32-characters", EMAIL_TRANSPORT: "", RESEND_API_KEY: "", EMAIL_FROM: "" };
let server;
let logs = "";
let count = 0;
async function check(name, action) { await action(); count++; console.log("PASS " + name); }
async function api(path, body, cookie = "") {
  return fetch(base + "/api/auth/" + path, { method: body ? "POST" : "GET", headers: { origin: base, "content-type": "application/json", cookie }, body: body ? JSON.stringify(body) : undefined, redirect: "manual" });
}
const cookies = response => response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
let manifest;
async function action(name, input, cookie = "") {
  const item = Object.entries(manifest.node).find(([, value]) => value.exportedName === name);
  assert.ok(item, "Action is included in build: " + name);
  const route = item[1].filename.endsWith("friendship.ts") ? "/friends" : "/dashboard";
  const response = await fetch(base + route, { method: "POST", headers: { origin: base, cookie, "next-action": item[0], "content-type": "text/plain;charset=UTF-8", accept: "text/x-component" }, body: JSON.stringify(input === undefined ? [] : [input]), redirect: "manual" });
  const body = await response.text();
  assert.equal(response.status, 200, name + ": " + body.slice(0, 500));
  const result = body.split("\n").map(line => line.slice(line.indexOf(":") + 1)).find(line => line.startsWith('{"ok":'));
  assert.ok(result, name + " must return a structured result: " + body.slice(0, 500));
  return JSON.parse(result);
}
async function read(path, cookie = "") {
  const response = await fetch(base + "/api/journal/" + path, { headers: { cookie } });
  return { status: response.status, cache: response.headers.get("cache-control"), body: await response.json() };
}
const stored = async (id, cookie) => (await read("entries?id=" + id, cookie)).body.entries[0];
async function page(path, cookie = "") {
  const response = await fetch(base + path, { headers: { cookie }, redirect: "manual" });
  return { response, html: await response.text() };
}
try {
  manifest = JSON.parse(await readFile(".next/server/server-reference-manifest.json", "utf8"));
  const migration = spawn(process.execPath, ["--import", "tsx", "scripts/migrate.ts"], { env, stdio: "pipe" });
  migration.stderr.on("data", data => { logs += data; });
  assert.equal(await new Promise((done, fail) => { migration.on("exit", done); migration.on("error", fail); }), 0, "Migration must succeed");
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], { env, stdio: "pipe" });
  server.stdout.on("data", data => { logs += data; }); server.stderr.on("data", data => { logs += data; });
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { if ((await fetch(base + "/login")).ok) { ready = true; break; } } catch { /* server starting */ }
    await new Promise(done => setTimeout(done, 100));
  }
  assert.ok(ready, "Isolated server must start");
  await check("public routes render", async () => {
    for (const path of ["/", "/login", "/register", "/forgot-password", "/reset-password"]) assert.equal((await page(path)).response.status, 200, path);
    assert.match((await page("/reset-password")).html, /Link sudah nggak berlaku/);
    assert.match((await page("/reset-password?token=test")).html, /Ulangi kata sandi baru/);
  });
  await check("protected navigation preserves the destination", async () => {
    const { response } = await page("/friends/example?page=2");
    assert.equal(response.status, 307);
    assert.equal(new URL(response.headers.get("location"), base).searchParams.get("callbackUrl"), "/friends/example?page=2");
  });
  const password = "HttpJournal2026!Only";
  async function register(name) {
    const response = await api("sign-up/email", { name, email: name + "@example.test", password });
    assert.equal(response.status, 200, await response.clone().text());
    return { ...(await response.json()).user, cookie: cookies(response) };
  }
  const owner = await register("http-owner"), reader = await register("http-reader"), stranger = await register("http-stranger");
  let entryId, invitation;
  await check("journal actions validate payloads before writes", async () => {
    assert.equal((await action("createEntryAction", { content: ["not text"] }, owner.cookie)).ok, false);
    assert.equal((await action("togglePrivacyAction", { entryId: "example", nextStatus: "PUBLIC" }, owner.cookie)).ok, false);
    assert.equal((await action("sendInviteEmailAction", { email: "invalid" }, owner.cookie)).ok, false);
  });
  await check("create, edit, reload preserve rich text and metadata", async () => {
    const created = await action("createEntryAction", { title: "HTTP journal", content: "<h2>Full story</h2><p>Hello <strong>reader</strong><script>bad()</script></p>", tags: ["daily"], createdAt: "2026-10-10T00:00:00Z" }, owner.cookie);
    assert.equal(created.ok, true); entryId = created.data.id;
    assert.equal((await action("updateEntryAction", { entryId, title: "Edited journal" }, owner.cookie)).ok, true);
    const entry = await stored(entryId, owner.cookie);
    assert.equal(entry.title, "Edited journal"); assert.deepEqual(entry.tags, ["daily"]); assert.equal(entry.createdAt, Date.parse("2026-10-10T00:00:00Z"));
    assert.match(entry.content, /<strong>reader<\/strong>/); assert.doesNotMatch(entry.content, /script|bad\(\)/);
    assert.equal((await action("updateEntryAction", { entryId, content: entry.content, tags: ["daily", "updated"] }, owner.cookie)).ok, true);
    assert.equal((await stored(entryId, owner.cookie)).tags.length, 2);
    assert.equal((await action("updateEntryAction", { entryId, title: "Stolen" }, stranger.cookie)).ok, false);
  });
  await check("the book reads only the signed-in owner's entries and is never cached", async () => {
    for (const path of ["index", "entries"]) assert.equal((await read(path, "")).status, 401);
    const index = await read("index", owner.cookie);
    assert.equal(index.cache, "private, no-store"); assert.deepEqual(index.body.entries.map(entry => entry[0]), [entryId]);
    const mine = await read("entries?id=" + entryId, owner.cookie);
    assert.match(mine.body.entries[0].content, /<strong>reader<\/strong>/); assert.equal(mine.cache, "private, no-store");
    assert.deepEqual((await read("entries?id=" + entryId, stranger.cookie)).body.entries, []);
    assert.equal((await read("entries?from=yesterday", owner.cookie)).status, 400);
    const model = await fetch(base + "/book/v1/palet-warna.png");
    assert.equal(model.headers.get("cache-control"), "public, max-age=31536000, immutable");
    const light = await fetch(base + "/book/v1/pantul-buku-sore.hdrz");
    assert.equal(light.headers.get("content-encoding"), null);
  });
  await check("every address of the journal opens the book and needs a session", async () => {
    for (const path of ["/dashboard", "/entry/new", "/entry/" + entryId, "/entry/" + entryId + "/edit", "/friends", "/settings"]) {
      const { response, html } = await page(path, owner.cookie);
      assert.equal(response.status, 200, path); assert.match(html, /class="book /, path);
      assert.doesNotMatch(html, /Edited journal/, path + " leaves reading entries to the book");
      assert.equal((await page(path)).response.status, 307, path);
    }
    for (const path of ["/buku", "/buku/friends"]) assert.equal((await page(path, owner.cookie)).response.status, 404, path);
  });
  await check("failed email delivery cancels its pending invite", async () => {
    const before = await action("getPendingInvites", undefined, owner.cookie);
    const sent = await action("sendInviteEmailAction", { email: reader.email }, owner.cookie);
    assert.equal(sent.ok, false);
    assert.equal((await action("getPendingInvites", undefined, owner.cookie)).data.length, before.data.length);
  });
  await check("email-bound invitation presents verification and wrong-account states", async () => {
    const invite = await action("createInviteLinkAction", { email: reader.email }, owner.cookie);
    assert.equal(invite.ok, true);
    assert.match((await page("/invite/" + invite.data.token, reader.cookie)).html, /Verifikasi email dulu, ya/);
    assert.match((await page("/invite/" + invite.data.token, stranger.cookie)).html, /Undangan ini buat akun lain/);
    assert.equal((await action("acceptInviteAction", { token: invite.data.token }, reader.cookie)).ok, false);
  });
  await check("link acceptance exposes only shared entries and full reader route", async () => {
    invitation = (await action("createInviteLinkAction", {}, owner.cookie)).data;
    assert.equal((await action("acceptInviteAction", { token: invitation.token }, reader.cookie)).ok, true);
    assert.equal((await action("getFriendUnlockedEntriesAction", { friendId: owner.id }, reader.cookie)).data.length, 0);
    assert.equal((await action("togglePrivacyAction", { entryId, nextStatus: "UNLOCKED" }, owner.cookie)).ok, true);
    const list = await action("getFriendUnlockedEntriesAction", { friendId: owner.id }, reader.cookie);
    assert.equal(list.data[0].id, entryId);
    assert.match((await page("/friends", reader.cookie)).html, /http-owner/);
    assert.match((await page("/friends/" + owner.id, reader.cookie)).html, /Edited journal/);
    assert.match((await page("/friends/" + owner.id + "/entry/" + entryId, reader.cookie)).html, /<strong>reader<\/strong>/);
    assert.equal((await action("getFriendUnlockedEntryByIdAction", { friendId: owner.id, entryId }, stranger.cookie)).ok, false);
  });
  await check("revocation and re-lock block direct entry URLs", async () => {
    await action("togglePrivacyAction", { entryId, nextStatus: "LOCKED" }, owner.cookie);
    assert.match((await page("/friends/" + owner.id + "/entry/" + entryId, reader.cookie)).html, /Jurnalnya belum bisa dibuka/);
    const link = (await action("getMyFriends", undefined, owner.cookie)).data[0];
    assert.equal((await action("removeFriendAction", { friendshipId: link.friendshipId }, owner.cookie)).ok, true);
    assert.equal((await action("getMyReadableAuthors", undefined, reader.cookie)).data.length, 0);
    assert.equal((await action("acceptInviteAction", { token: invitation.token }, reader.cookie)).ok, false);
  });
  await check("delete entry, account, and logout complete through HTTP", async () => {
    assert.equal((await action("deleteEntryAction", { entryId }, owner.cookie)).ok, true);
    assert.equal(await stored(entryId, owner.cookie), undefined);
    assert.equal((await api("delete-user", { password }, owner.cookie)).status, 200);
    assert.equal(await (await api("get-session", undefined, owner.cookie)).json(), null);
    assert.equal((await api("sign-out", {}, reader.cookie)).status, 200);
    assert.equal((await page("/dashboard", reader.cookie)).response.status, 307);
  });
  console.log(count + " HTTP flow checks passed against an isolated production build.");
} catch (error) {
  console.error(error);
  console.error(logs.slice(-4000));
  process.exitCode = 1;
} finally {
  if (server && server.exitCode === null) { const exit = new Promise(done => server.once("exit", done)); server.kill(); await exit; }
  assert.equal(dirname(resolve(directory)), resolve(tmpdir()));
  assert.ok(basename(directory).startsWith("jurnalku-http-"));
  await rm(directory, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
}
