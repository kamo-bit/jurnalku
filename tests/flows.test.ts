import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { eq } from "drizzle-orm";
import * as schema from "../src/lib/db/schema";
import * as v from "../src/lib/validation";
import { internalDestination } from "../src/lib/navigation";
import { htmlToText } from "../src/lib/plain-text";
import { reconcileDraft } from "../src/lib/draft";

test("Jurnalku: account, journal, sharing, and migration regressions", async t => {
  const directory = process.env.JURNALKU_TEST_DIR ?? "";
  assert.ok(directory, "Run through npm test to isolate the database and clean up its files.");
  Object.assign(process.env, {
    NODE_ENV: "test", TURSO_DATABASE_URL: "file:" + join(directory, "test.db").replaceAll("\\", "/"), TURSO_AUTH_TOKEN: "",
    BETTER_AUTH_URL: "http://localhost:3000", NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    BETTER_AUTH_SECRET: "isolated-jurnalku-regression-secret-at-least-32-characters",
    EMAIL_TRANSPORT: "file", EMAIL_CAPTURE_DIR: join(directory, "mail"),
  });
  const setup = createClient({ url: process.env.TURSO_DATABASE_URL! });
  // Simulate an existing database created with db:push, with data but no migration ledger.
  const baseline = await readFile("drizzle/0000_mushy_hairball.sql", "utf8");
  await setup.batch(baseline.split("--> statement-breakpoint").map(sql => sql.trim()).filter(Boolean), "write");
  await setup.execute("INSERT INTO user (id,name,email,email_verified,created_at,updated_at) VALUES ('legacy','Legacy','legacy@example.test',0,1,1)");
  await setup.execute("INSERT INTO journal_entries (id,user_id,title,content) VALUES ('legacy-entry','legacy','Legacy journal','<p>Keep me</p>')");
  await migrate(drizzle(setup), { migrationsFolder: "./drizzle" });
  await migrate(drizzle(setup), { migrationsFolder: "./drizzle" });
  setup.close();
  const { db, client } = await import("../src/lib/db");
  const q = await import("../src/lib/db/queries/entries");
  const f = await import("../src/lib/db/queries/friends");
  const { auth } = await import("../src/lib/auth");
  const { sanitizeJournalHtml } = await import("../src/lib/journal-html");
  const { sendEmail } = await import("../src/lib/email");
  const password = "TestJournal2026!Strong";
  const call = (path: string, body?: object, cookie = "") => auth.handler(new Request("http://localhost:3000/api/auth/" + path, {
    method: body ? "POST" : "GET", headers: { "content-type": "application/json", origin: "http://localhost:3000", cookie }, body: body ? JSON.stringify(body) : undefined,
  }));
  const cookieOf = (response: Response) => response.headers.getSetCookie().map(value => value.split(";")[0]).join("; ");
  async function signup(name: string) {
    const response = await call("sign-up/email", { name, email: name.toLowerCase() + "@example.test", password });
    assert.equal(response.status, 200, await response.clone().text());
    const data = await response.json();
    return { user: data.user as { id: string; email: string; emailVerified: boolean }, cookie: cookieOf(response) };
  }
  async function latestMail(email: string, subject: string) {
    const files = await readdir(join(directory, "mail"));
    const messages = await Promise.all(files.sort().reverse().map(async file => JSON.parse(await readFile(join(directory, "mail", file), "utf8")) as { to: string; subject: string; text: string }));
    const message = messages.find(item => item.to === email && item.subject.includes(subject));
    assert.ok(message, "Expected captured email");
    const url = message.text.match(/https?:\/\/\S+/)?.[0];
    assert.ok(url, "Expected working link in email");
    return new URL(url);
  }
  try {
    await t.test("existing data survives migration and migration can run twice", async () => {
      assert.equal((await q.getEntryById("legacy", "legacy-entry"))?.title, "Legacy journal");
    });
    const owner = await signup("Owner"), reader = await signup("Reader"), stranger = await signup("Stranger");
    await t.test("registration establishes session; wrong password is rejected", async () => {
      const session = await (await call("get-session", undefined, owner.cookie)).json();
      assert.equal(session.user.id, owner.user.id);
      assert.equal((await call("sign-in/email", { email: owner.user.email, password: "wrong-password" })).status, 401);
    });
    await t.test("runtime schemas reject malformed data and normalize tags", () => {
      for (const input of [null, { content: [] }, { content: "ok", tags: [1] }, { content: "ok", createdAt: "garbage" }, { content: "ok", title: "x".repeat(301) }]) assert.throws(() => v.validate(v.createEntrySchema, input));
      for (const page of [-1, 0, 1.2, "1", 10001]) assert.throws(() => v.validate(v.entriesSchema, { page }));
      assert.throws(() => v.validate(v.privacySchema, { entryId: "e", nextStatus: "PUBLIC" }));
      assert.throws(() => v.validate(v.emailInviteSchema, { email: "x@y" }));
      assert.throws(() => v.validate(v.decisionSchema, { token: "" }));
      assert.deepEqual(v.validate(v.createEntrySchema, { content: "ok", tags: [" Travel ", "travel"] }).tags, ["travel"]);
    });
    await t.test("callback destinations cannot escape the app or execute JavaScript", () => {
      for (const path of ["javascript:alert(1)", "//evil.test", "/\\evil.test", "https://evil.test", "/\n/evil.test"]) assert.equal(internalDestination(path), "/dashboard");
      assert.equal(internalDestination("/invite/test?x=1"), "/invite/test?x=1");
    });
    await t.test("rich text keeps formatting while stripping executable markup", () => {
      const safe = sanitizeJournalHtml('<h2>Title</h2><p><strong>Good</strong><img src=x onerror=alert(1)><script>alert(1)</script><a href="javascript:alert(1)">bad</a><iframe src="https://evil.test"></iframe></p>');
      assert.match(safe, /<h2>Title<\/h2>/); assert.match(safe, /<strong>Good<\/strong>/);
      assert.doesNotMatch(safe, /script|onerror|javascript:|iframe|<img/);
    });
    const createdAt = new Date("2026-10-09T23:30:00Z");
    const { id: entryId } = await q.createEntry(owner.user.id, "A quiet day", "<h2>Morning</h2><p>A memory with <strong>bold text</strong>.</p>", ["memory"], createdAt);
    await t.test("create is private; owner isolation protects read/write/delete/privacy", async () => {
      assert.equal((await q.getEntryById(owner.user.id, entryId))?.privacyStatus, "LOCKED");
      assert.equal(await q.getEntryById(stranger.user.id, entryId), undefined);
      await assert.rejects(q.updateEntry(stranger.user.id, entryId, "stolen"));
      await assert.rejects(q.deleteEntry(stranger.user.id, entryId));
      await assert.rejects(q.togglePrivacy(stranger.user.id, entryId, "UNLOCKED"));
    });
    await t.test("partial edits preserve tags, date, and privacy", async () => {
      await q.togglePrivacy(owner.user.id, entryId, "UNLOCKED");
      await q.updateEntry(owner.user.id, entryId, "New title");
      const entry = await q.getEntryWithTags(owner.user.id, entryId);
      assert.equal(entry?.createdAt.toISOString(), createdAt.toISOString());
      assert.equal(entry?.privacyStatus, "UNLOCKED");
      assert.deepEqual(entry?.tags.map(tag => tag.name), ["memory"]);
    });
    await t.test("complete edits replace tags atomically and cannot change another owner's tags", async () => {
      await q.updateEntry(owner.user.id, entryId, undefined, undefined, ["daily", "memory"]);
      assert.deepEqual((await q.getEntryWithTags(owner.user.id, entryId))?.tags.map(tag => tag.name).sort(), ["daily", "memory"]);
      await assert.rejects(q.updateEntry(stranger.user.id, entryId, undefined, undefined, ["stolen"]));
      assert.deepEqual((await q.getEntryWithTags(owner.user.id, entryId))?.tags.map(tag => tag.name).sort(), ["daily", "memory"]);
      await q.updateEntry(owner.user.id, entryId, undefined, undefined, ["memory"]);
    });
    await t.test("parallel journal saves do not hold a lingering database lock", async () => {
      const ids = await Promise.all(Array.from({ length: 4 }, (_, index) => q.createEntry(owner.user.id, "Concurrent " + index, "<p>Draft</p>", ["temp"])));
      await Promise.all(ids.map(({ id }) => q.updateEntry(owner.user.id, id, "Updated", "<p>Saved</p>", ["updated"])));
      for (const { id } of ids) { assert.equal((await q.getEntryWithTags(owner.user.id, id))?.tags[0].name, "updated"); await q.deleteEntry(owner.user.id, id); }
    });
    await t.test("search finds body, tag filters work, and calendar follows reader timezone", async () => {
      assert.equal((await q.getEntries(owner.user.id, { search: "memory" }))[0]?.id, entryId);
      assert.equal((await q.getEntries(owner.user.id, { tag: "memory" })).length, 1);
      assert.equal((await q.getEntries(owner.user.id, { date: "2026-10-09T15:00:00Z", dateEnd: "2026-10-10T15:00:00Z" })).length, 1);
      assert.deepEqual(await q.getCalendarEntryDays(owner.user.id, { month: 10, year: 2026, rangeStart: "2026-09-30T15:00:00Z", rangeEnd: "2026-10-31T15:00:00Z", timeZone: "Asia/Tokyo" }), [10]);
    });
    await t.test("search matches the text a reader sees, not markup, and paginates", async () => {
      const writer = await signup("searcher");
      const titles = async (search: string, page = 1) => (await q.getEntries(writer.user.id, { search, page })).map(entry => entry.title);
      const at = (minute: number) => new Date(Date.UTC(2026, 9, 1, 0, minute));
      await q.createEntry(writer.user.id, "Formatted", "<p>Hello <strong>world</strong></p>", [], at(1));
      await q.createEntry(writer.user.id, "Ampersand", "<p>coffee & tea</p>", [], at(2));
      await q.createEntry(writer.user.id, "Split word", "<p>un<em>believ</em>able</p><p>next line</p>", [], at(3));
      await q.createEntry(writer.user.id, "50% done", "<p>progress_note</p>", [], at(4));
      assert.deepEqual(await titles("strong"), []);
      assert.deepEqual(await titles("amp;"), []);
      assert.deepEqual(await titles("HELLO WORLD"), ["Formatted"]);
      assert.deepEqual(await titles("coffee & tea"), ["Ampersand"]);
      assert.deepEqual(await titles("unbelievable next"), ["Split word"]);
      assert.deepEqual(await titles("%"), ["50% done"]);
      assert.deepEqual(await titles("_"), ["50% done"]);
      assert.deepEqual(await q.getEntries(owner.user.id, { search: "unbelievable" }), []);
      // Older than everything above, and spread over more than one internal read batch.
      await db.insert(schema.journalEntries).values(Array.from({ length: 130 }, (_, index) => ({ id: "bulk-" + index, userId: writer.user.id, title: "Bulk " + index, content: index % 5 ? "<p>other</p>" : "<p>needle</p>", createdAt: new Date(Date.UTC(2026, 8, 1, 0, -index)) })));
      const first = await titles("needle"), second = await titles("needle", 2);
      assert.equal(first.length, 20); assert.equal(second.length, 6);
      assert.equal(new Set([...first, ...second]).size, 26);
      assert.equal(second.at(-1), "Bulk 125");
      assert.deepEqual(await titles("needle", 3), []);
    });
    await t.test("saves report the stored version so stale drafts are never restored silently", async () => {
      const created = await q.createEntry(owner.user.id, "Draft check", "<p>first</p>");
      const stored = await q.getEntryWithTags(owner.user.id, created.id); assert.ok(stored);
      assert.equal(created.updatedAt.getTime(), stored.updatedAt.getTime());
      const updated = await q.updateEntry(owner.user.id, created.id, undefined, "<p>second</p>", ["b", "a"]);
      const entry = await q.getEntryWithTags(owner.user.id, created.id); assert.ok(entry);
      assert.equal(updated.updatedAt.getTime(), entry.updatedAt.getTime());
      const saved = { title: "Draft check", content: "<p>second</p>", tags: ["b", "a"], createdAt: entry.createdAt, updatedAt: entry.updatedAt };
      const base = entry.updatedAt.toISOString(), earlier = new Date(entry.updatedAt.getTime() - 60_000).toISOString();
      const draft = { title: "Draft check", content: "<p>unsaved</p>", tags: ["a", "b"] };
      assert.equal(reconcileDraft({ ...draft, baseUpdatedAt: base }, saved), "restore");
      assert.equal(reconcileDraft({ ...draft, baseUpdatedAt: earlier }, saved), "ask");
      assert.equal(reconcileDraft(draft, saved), "ask");
      assert.equal(reconcileDraft({ ...draft, content: "<p>second</p>", baseUpdatedAt: earlier }, saved), "discard");
      await q.deleteEntry(owner.user.id, created.id);
    });
    await t.test("plain text keeps words whole and decodes escaped characters once", () => {
      assert.equal(htmlToText("<h2>A</h2><p>un<strong>brok</strong>en&nbsp;<a href=\"https://example.test\">link</a></p><p>&amp;lt; &lt;b&gt;</p>"), "A unbroken link &lt; <b>");
    });
    await t.test("date filters respect the 23-hour daylight-saving day", async () => {
      const { id: inside } = await q.createEntry(owner.user.id, "DST day", "<p>inside</p>", [], new Date("2026-03-09T03:59:00Z"));
      await q.createEntry(owner.user.id, "Next day", "<p>outside</p>", [], new Date("2026-03-09T04:00:00Z"));
      const params = v.validate(v.entriesSchema, { date: "2026-03-08T05:00:00Z", dateEnd: "2026-03-09T04:00:00Z" });
      assert.deepEqual((await q.getEntries(owner.user.id, params)).map(entry => entry.id), [inside]);
    });
    const invitation = await f.createInviteToken(owner.user.id, reader.user.email);
    await t.test("email invitations reject wrong accounts, unverified recipients, and owner", async () => {
      await assert.rejects(f.decideInvite(invitation, stranger.user, "ACCEPTED"), /akun lain/);
      await assert.rejects(f.decideInvite(invitation, reader.user, "ACCEPTED"), /Verifikasi/);
      await assert.rejects(f.decideInvite(invitation, owner.user, "REJECTED"), /sendiri/);
      assert.ok(await f.getValidInviteToken(invitation));
    });
    await t.test("verification email leads to a verified account", async () => {
      const response = await call("send-verification-email", { email: reader.user.email, callbackURL: "/verify-email" }, reader.cookie);
      assert.equal(response.status, 200, await response.clone().text());
      const url = await latestMail(reader.user.email, "Verifikasi");
      const verified = await auth.handler(new Request(url, { headers: { cookie: reader.cookie } }));
      assert.equal(verified.status, 302);
      const current = await db.query.user.findFirst({ where: eq(schema.user.id, reader.user.id) });
      assert.equal(current?.emailVerified, true);
      reader.user.emailVerified = true;
    });
    await t.test("accepting grants only the inviter's shared entries and appears in both lists", async () => {
      await f.decideInvite(invitation, reader.user, "ACCEPTED");
      assert.equal((await f.getFriendsList(owner.user.id))[0]?.inviteeId, reader.user.id);
      assert.equal((await f.getReadableAuthors(reader.user.id))[0]?.id, owner.user.id);
      assert.deepEqual((await q.getFriendUnlockedEntries(reader.user.id, owner.user.id)).map(entry => entry.id), [entryId]);
      assert.match((await q.getFriendUnlockedEntryById(reader.user.id, owner.user.id, entryId)).content, /<strong>bold text<\/strong>/);
      await assert.rejects(q.getFriendUnlockedEntries(owner.user.id, reader.user.id));
      await assert.rejects(q.getFriendUnlockedEntryById(stranger.user.id, owner.user.id, entryId));
      await assert.rejects(f.decideInvite(invitation, reader.user, "ACCEPTED"));
    });
    await t.test("private status immediately prevents direct friend reads", async () => {
      await q.togglePrivacy(owner.user.id, entryId, "LOCKED");
      assert.equal((await q.getFriendUnlockedEntries(reader.user.id, owner.user.id)).length, 0);
      await assert.rejects(q.getFriendUnlockedEntryById(reader.user.id, owner.user.id, entryId));
      await q.togglePrivacy(owner.user.id, entryId, "UNLOCKED");
    });
    await t.test("rejecting a duplicate invite does not revoke existing access", async () => {
      const duplicate = await f.createInviteToken(owner.user.id);
      await f.decideInvite(duplicate, reader.user, "REJECTED");
      assert.equal((await f.getReadableAuthors(reader.user.id)).length, 1);
    });
    await t.test("reject, cancel, expiration, and cross-owner cancellation enforce boundaries", async () => {
      const reject = await f.createInviteToken(owner.user.id);
      await f.decideInvite(reject, stranger.user, "REJECTED");
      await assert.rejects(q.getFriendUnlockedEntries(stranger.user.id, owner.user.id));
      const cancel = await f.createInviteToken(owner.user.id);
      const token = await f.getValidInviteToken(cancel); assert.ok(token);
      await assert.rejects(f.cancelInviteByToken(stranger.user.id, token.id));
      await f.cancelInviteByToken(owner.user.id, token.id);
      await assert.rejects(f.decideInvite(cancel, stranger.user, "ACCEPTED"));
      const expired = await f.createInviteToken(owner.user.id);
      await db.update(schema.inviteTokens).set({ expiresAt: new Date(0) }).where(eq(schema.inviteTokens.token, expired));
      await assert.rejects(f.decideInvite(expired, stranger.user, "ACCEPTED"));
    });
    await t.test("revocation removes read access and invalidates all old open invitations", async () => {
      const oldLink = await f.createInviteToken(owner.user.id);
      const link = (await f.getFriendsList(owner.user.id))[0];
      await assert.rejects(f.removeFriendship(stranger.user.id, link.friendshipId));
      await f.removeFriendship(owner.user.id, link.friendshipId);
      assert.equal((await f.getReadableAuthors(reader.user.id)).length, 0);
      await assert.rejects(q.getFriendUnlockedEntryById(reader.user.id, owner.user.id, entryId));
      await assert.rejects(f.decideInvite(oldLink, reader.user, "ACCEPTED"));
    });
    await t.test("two simultaneous claims of one invitation grant exactly one reader", async () => {
      const token = await f.createInviteToken(owner.user.id);
      const results = await Promise.allSettled([f.decideInvite(token, reader.user, "ACCEPTED"), f.decideInvite(token, stranger.user, "ACCEPTED")]);
      assert.equal(results.filter(result => result.status === "fulfilled").length, 1);
      assert.equal((await f.getFriendsList(owner.user.id)).length, 1);
      assert.equal(await f.getValidInviteToken(token), undefined);
    });
    await t.test("pagination is stable even when timestamps match", async () => {
      const winner = (await f.getFriendsList(owner.user.id))[0].inviteeId;
      for (let index = 0; index < 22; index++) {
        const { id } = await q.createEntry(owner.user.id, "Page " + index, "<p>Full content</p>", [], new Date("2026-10-10T00:00:00Z"));
        await q.togglePrivacy(owner.user.id, id, "UNLOCKED");
      }
      const first = await q.getFriendUnlockedEntries(winner, owner.user.id, 1), second = await q.getFriendUnlockedEntries(winner, owner.user.id, 2);
      assert.equal(first.length, 20); assert.equal(second.length, 3);
      assert.equal(new Set([...first, ...second].map(entry => entry.id)).size, 23);
    });
    await t.test("legacy unsafe HTML is sanitized when loaded", async () => {
      await db.update(schema.journalEntries).set({ content: '<p onclick="alert(1)">Legacy</p><script>evil()</script>' }).where(eq(schema.journalEntries.id, entryId));
      assert.equal((await q.getEntryById(owner.user.id, entryId))?.content, "<p>Legacy</p>");
    });
    await t.test("deleting an entry removes tags", async () => {
      await q.deleteEntry(owner.user.id, entryId);
      assert.equal((await db.select().from(schema.tags).where(eq(schema.tags.entryId, entryId))).length, 0);
    });
    await t.test("profile updates and password change work; wrong current password fails", async () => {
      assert.equal((await call("update-user", { name: "A new name" }, owner.cookie)).status, 200);
      assert.equal((await call("change-password", { currentPassword: "incorrect", newPassword: "NewTestPassword2026!" }, owner.cookie)).status, 400);
      assert.equal((await call("change-password", { currentPassword: password, newPassword: "NewTestPassword2026!", revokeOtherSessions: true }, owner.cookie)).status, 200);
      assert.equal((await call("sign-in/email", { email: owner.user.email, password: "NewTestPassword2026!" })).status, 200);
    });
    await t.test("reset request hides account existence, resets password, invalidates sessions and token", async () => {
      assert.equal((await call("request-password-reset", { email: "missing@example.test", redirectTo: "/reset-password" })).status, 200);
      assert.equal((await call("request-password-reset", { email: reader.user.email, redirectTo: "/reset-password" })).status, 200);
      const url = await latestMail(reader.user.email, "Atur ulang");
      const redirect = await auth.handler(new Request(url));
      assert.equal(redirect.status, 302);
      const token = new URL(redirect.headers.get("location")!, "http://localhost:3000").searchParams.get("token"); assert.ok(token);
      assert.equal((await call("reset-password", { token, newPassword: "ResetTestPassword2026!" })).status, 200);
      assert.equal(await (await call("get-session", undefined, reader.cookie)).json(), null);
      assert.equal((await call("reset-password", { token, newPassword: "OtherPassword2026!" })).status, 400);
      assert.equal((await call("sign-in/email", { email: reader.user.email, password })).status, 401);
      assert.equal((await call("sign-in/email", { email: reader.user.email, password: "ResetTestPassword2026!" })).status, 200);
      assert.equal((await call("reset-password", { token: "expired-or-invalid", newPassword: "OtherPassword2026!" })).status, 400);
    });
    await t.test("logout invalidates its session", async () => {
      assert.equal((await call("sign-out", {}, stranger.cookie)).status, 200);
      assert.equal(await (await call("get-session", undefined, stranger.cookie)).json(), null);
    });
    await t.test("account deletion requires correct password and cleans all related data", async () => {
      const doomed = await signup("DeleteMe");
      const { id: entry } = await q.createEntry(doomed.user.id, "Remove me", "<p>Private</p>", ["remove"]);
      await f.createInviteToken(doomed.user.id);
      await f.createInviteToken(owner.user.id, doomed.user.email);
      const link = await f.createInviteToken(doomed.user.id); await f.decideInvite(link, owner.user, "ACCEPTED");
      assert.equal((await call("delete-user", { password: "incorrect" }, doomed.cookie)).status, 400);
      assert.ok(await q.getEntryById(doomed.user.id, entry));
      const response = await call("delete-user", { password }, doomed.cookie);
      assert.equal(response.status, 200, await response.clone().text());
      assert.equal(await db.query.user.findFirst({ where: eq(schema.user.id, doomed.user.id) }), undefined);
      for (const table of ["journal_entries", "session", "account"]) assert.equal((await client.execute({ sql: "SELECT count(*) as n FROM " + table + " WHERE user_id = ?", args: [doomed.user.id] })).rows[0].n, 0);
      assert.equal((await client.execute({ sql: "SELECT count(*) as n FROM tags WHERE entry_id = ?", args: [entry] })).rows[0].n, 0);
      assert.equal((await client.execute({ sql: "SELECT count(*) as n FROM friendships WHERE inviter_id = ? OR invitee_id = ?", args: [doomed.user.id, doomed.user.id] })).rows[0].n, 0);
      assert.equal((await client.execute({ sql: "SELECT count(*) as n FROM invite_tokens WHERE inviter_id = ? OR invitee_email = ?", args: [doomed.user.id, doomed.user.email] })).rows[0].n, 0);
      assert.equal(await (await call("get-session", undefined, doomed.cookie)).json(), null);
      await assert.rejects(q.createEntry(doomed.user.id, "Orphan", "<p>Must fail</p>"));
      await assert.rejects(f.createInviteToken(doomed.user.id));
    });
    await t.test("email failures cannot masquerade as successful delivery", async () => {
      delete process.env.EMAIL_TRANSPORT; delete process.env.RESEND_API_KEY; delete process.env.EMAIL_FROM;
      await assert.rejects(sendEmail({ to: "nobody@example.test", subject: "Never sent", text: "Test" }), /belum tersedia/);
      const originalFetch = globalThis.fetch;
      process.env.RESEND_API_KEY = "re_test_only"; process.env.EMAIL_FROM = "test@example.test";
      globalThis.fetch = async () => new Response(JSON.stringify({ name: "validation_error", message: "Rejected test delivery" }), { status: 422, headers: { "content-type": "application/json" } });
      try { await assert.rejects(sendEmail({ to: "nobody@example.test", subject: "Never sent", text: "Test" }), /belum terkirim/); }
      finally { globalThis.fetch = originalFetch; }
    });
  } finally {
    client.close();
  }
});
