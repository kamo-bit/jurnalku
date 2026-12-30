import { sqliteTable, text, integer, unique, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const journalEntries = sqliteTable('journal_entries', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  title: text('title'),
  content: text('content').notNull().default(''),
  privacyStatus: text('privacy_status', { enum: ['LOCKED', 'UNLOCKED'] }).notNull().default('LOCKED'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`),
}, (table) => {
  return {
    userIdIdx: index('journal_entries_user_id_idx').on(table.userId),
    privacyStatusIdx: index('journal_entries_privacy_status_idx').on(table.privacyStatus),
    createdAtIdx: index('journal_entries_created_at_idx').on(table.createdAt),
    userIdPrivacyStatusIdx: index('journal_entries_user_id_privacy_status_idx').on(table.userId, table.privacyStatus),
  };
});

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  entryId: text('entry_id').notNull().references(() => journalEntries.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
}, table => [index('tags_entry_id_idx').on(table.entryId)]);

export const friendships = sqliteTable('friendships', {
  id: text('id').primaryKey(),
  inviterId: text('inviter_id').notNull(),
  inviteeId: text('invitee_id').notNull(),
  status: text('status', { enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'REMOVED'] }).notNull().default('PENDING'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`),
}, (table) => {
  return {
    inviterIdIdx: index('friendships_inviter_id_idx').on(table.inviterId),
    inviteeIdIdx: index('friendships_invitee_id_idx').on(table.inviteeId),
    statusIdx: index('friendships_status_idx').on(table.status),
    inviterInviteeUnique: unique('friendships_inviter_invitee_unique').on(table.inviterId, table.inviteeId),
  };
});

export const inviteTokens = sqliteTable('invite_tokens', {
  id: text('id').primaryKey(),
  token: text('token').notNull().unique(),
  inviterId: text('inviter_id').notNull(),
  inviteeEmail: text('invitee_email'),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  usedAt: integer('used_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(sql`(strftime('%s', 'now'))`),
}, (table) => {
  return {
    tokenIdx: index('invite_tokens_token_idx').on(table.token),
    inviterIdx: index('invite_tokens_inviter_idx').on(table.inviterId),
  };
});

export const user = sqliteTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
	image: text("image"),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});

export const session = sqliteTable("session", {
	id: text("id").primaryKey(),
	expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
	token: text("token").notNull().unique(),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull().references(() => user.id)
});

export const account = sqliteTable("account", {
	id: text("id").primaryKey(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull().references(() => user.id),
	user: text("user"),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: integer("access_token_expires_at", { mode: "timestamp" }),
	refreshTokenExpiresAt: integer("refresh_token_expires_at", { mode: "timestamp" }),
	scope: text("scope"),
	password: text("password"),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull()
});

export const verification = sqliteTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
	createdAt: integer("created_at", { mode: "timestamp" }),
	updatedAt: integer("updated_at", { mode: "timestamp" })
});
