import { z } from "zod";
import { UserFacingError } from "./errors";

export function validate<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (!result.success) throw new UserFacingError("Ada isian yang belum sesuai. Cek lagi, ya.");
  return result.data;
}

export const idSchema = z.string().trim().min(1).max(128);
export const tokenSchema = z.uuid();
export const emailSchema = z.email().max(254).transform(value => value.toLowerCase());
export const pageSchema = z.number().int().min(1).max(10000).optional();
const instant = z.union([z.date(), z.iso.datetime({ offset: true })]).transform(value => new Date(value));
const tag = z.string().trim().min(1).max(30).transform(value => value.toLowerCase());
const fields = {
  title: z.string().trim().max(300).optional(),
  content: z.string().max(200000),
  tags: z.array(tag).max(10).transform(values => [...new Set(values)]).optional(),
  createdAt: instant.optional(),
};
export const createEntrySchema = z.object(fields);
export const updateEntrySchema = z.object({ ...fields, content: fields.content.optional(), entryId: idSchema });
export const entryIdSchema = z.object({ entryId: idSchema });
export const privacySchema = entryIdSchema.extend({ nextStatus: z.enum(["LOCKED", "UNLOCKED"]) });
export const entriesSchema = z.object({
  page: pageSchema, search: z.string().trim().max(200).optional(), tag: tag.optional(),
  date: z.iso.datetime({ offset: true }).optional(), dateEnd: z.iso.datetime({ offset: true }).optional(),
}).refine(value => !value.date && !value.dateEnd || !!value.date && !!value.dateEnd &&
  Date.parse(value.dateEnd) > Date.parse(value.date) && Date.parse(value.dateEnd) - Date.parse(value.date) <= 26 * 3600000);
export const calendarSchema = z.object({
  month: z.number().int().min(1).max(12), year: z.number().int().min(1970).max(9999),
  rangeStart: z.iso.datetime({ offset: true }), rangeEnd: z.iso.datetime({ offset: true }),
  timeZone: z.string().max(100).refine(value => { try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; } }),
}).refine(value => Date.parse(value.rangeEnd) > Date.parse(value.rangeStart) && Date.parse(value.rangeEnd) - Date.parse(value.rangeStart) <= 32 * 86400000);
export const friendEntriesSchema = z.object({ friendId: idSchema, page: pageSchema });
export const friendEntrySchema = z.object({ friendId: idSchema, entryId: idSchema });
export const searchSchema = z.object({ query: z.string().trim().max(200), page: pageSchema });
export const timelineSchema = z.object({ page: pageSchema });
export const inviteSchema = z.object({ email: emailSchema.optional() });
export const emailInviteSchema = z.object({ email: emailSchema });
export const decisionSchema = z.object({ token: tokenSchema });
export const friendshipIdSchema = z.object({ friendshipId: idSchema });
export const cancelSchema = z.object({ tokenId: idSchema.optional(), friendshipId: idSchema.optional() })
  .refine(value => Boolean(value.tokenId) !== Boolean(value.friendshipId));
