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
const pageSchema = z.number().int().min(1).max(10000).optional();
const instant = z.union([z.date(), z.iso.datetime({ offset: true })]).transform(value => new Date(value));
const tag = z.string().trim().min(1).max(30).transform(value => value.toLowerCase());
const fields = {
  title: z.string().trim().max(300).optional(),
  content: z.string().max(200000),
  tags: z.array(tag).max(10).transform(values => [...new Set(values)]).optional(),
  createdAt: instant.optional(),
};
export const createEntrySchema = z.object({ ...fields, id: z.uuid().optional() });
export const updateEntrySchema = z.object({ ...fields, content: fields.content.optional(), entryId: idSchema, baseUpdatedAt: instant.optional() });
export const entryIdSchema = z.object({ entryId: idSchema });
export const privacySchema = entryIdSchema.extend({ nextStatus: z.enum(["LOCKED", "UNLOCKED"]), baseUpdatedAt: instant.optional() });
const cursor = z.string().max(160).regex(/^-?\d{1,12}_.+$/).transform(value => {
  const split = value.indexOf("_");
  return { createdAt: new Date(Number(value.slice(0, split)) * 1000), id: value.slice(split + 1) };
});
export const bookPageSchema = z.union([
  z.object({ ids: z.array(idSchema).min(1).max(100) }),
  z.strictObject({ from: instant.optional(), to: instant.optional(), cursor: cursor.optional() }),
]);
export const friendEntriesSchema = z.object({ friendId: idSchema, page: pageSchema });
export const friendEntrySchema = z.object({ friendId: idSchema, entryId: idSchema });
export const inviteSchema = z.object({ email: emailSchema.optional() });
export const emailInviteSchema = z.object({ email: emailSchema });
export const decisionSchema = z.object({ token: tokenSchema });
export const friendshipIdSchema = z.object({ friendshipId: idSchema });
export const cancelSchema = z.object({ tokenId: idSchema.optional(), friendshipId: idSchema.optional() })
  .refine(value => Boolean(value.tokenId) !== Boolean(value.friendshipId));
