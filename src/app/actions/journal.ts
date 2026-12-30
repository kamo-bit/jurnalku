"use server";

import { authenticatedAction } from "@/lib/action";
import * as query from "@/lib/db/queries/entries";
import * as v from "@/lib/validation";
import type { CreateEntryInput, UpdateEntryInput, TogglePrivacyInput, FriendEntriesParams, FriendEntryByIdParams } from "@/lib/contracts/journal";

export async function createEntryAction(input: CreateEntryInput) {
  return authenticatedAction(async user => {
    const data = v.validate(v.createEntrySchema, input);
    return query.createEntry(user.id, data.title, data.content, data.tags, data.createdAt, data.id);
  });
}
export async function updateEntryAction(input: UpdateEntryInput) {
  return authenticatedAction(async user => {
    const data = v.validate(v.updateEntrySchema, input);
    return query.updateEntry(user.id, data.entryId, data.title, data.content, data.tags, data.createdAt, data.baseUpdatedAt);
  });
}
export async function deleteEntryAction(input: { entryId: string }) {
  return authenticatedAction(async user => { await query.deleteEntry(user.id, v.validate(v.entryIdSchema, input).entryId); return null; });
}
export async function togglePrivacyAction(input: TogglePrivacyInput) {
  return authenticatedAction(async user => { const data = v.validate(v.privacySchema, input); return query.togglePrivacy(user.id, data.entryId, data.nextStatus, data.baseUpdatedAt); });
}
export async function getFriendUnlockedEntriesAction(params: FriendEntriesParams) {
  return authenticatedAction(user => { const data = v.validate(v.friendEntriesSchema, params); return query.getFriendUnlockedEntries(user.id, data.friendId, data.page); });
}
export async function getFriendUnlockedEntryByIdAction(params: FriendEntryByIdParams) {
  return authenticatedAction(user => { const data = v.validate(v.friendEntrySchema, params); return query.getFriendUnlockedEntryById(user.id, data.friendId, data.entryId); });
}
