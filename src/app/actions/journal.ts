"use server";

import { authenticatedAction } from "@/lib/action";
import { UserFacingError } from "@/lib/errors";
import * as query from "@/lib/db/queries/entries";
import * as v from "@/lib/validation";
import type { CreateEntryInput, UpdateEntryInput, TogglePrivacyInput, GetMyEntriesParams, SearchEntriesParams, TimelineParams, CalendarQueryParams, FriendEntriesParams, FriendEntryByIdParams } from "@/lib/contracts/journal";

export async function createEntryAction(input: CreateEntryInput) {
  return authenticatedAction(async user => {
    const data = v.validate(v.createEntrySchema, input);
    return query.createEntry(user.id, data.title, data.content, data.tags, data.createdAt);
  });
}
export async function updateEntryAction(input: UpdateEntryInput) {
  return authenticatedAction(async user => {
    const data = v.validate(v.updateEntrySchema, input);
    return query.updateEntry(user.id, data.entryId, data.title, data.content, data.tags, data.createdAt);
  });
}
export async function deleteEntryAction(input: { entryId: string }) {
  return authenticatedAction(async user => { await query.deleteEntry(user.id, v.validate(v.entryIdSchema, input).entryId); return null; });
}
export async function togglePrivacyAction(input: TogglePrivacyInput) {
  return authenticatedAction(async user => { const data = v.validate(v.privacySchema, input); await query.togglePrivacy(user.id, data.entryId, data.nextStatus); return null; });
}
export async function getMyEntries(params: GetMyEntriesParams) {
  return authenticatedAction(user => query.getEntries(user.id, v.validate(v.entriesSchema, params)));
}
export async function getMyEntryById(entryId: string) {
  return authenticatedAction(async user => {
    const entry = await query.getEntryById(user.id, v.validate(v.idSchema, entryId));
    if (!entry) throw new UserFacingError("Tulisannya nggak ketemu.");
    return entry;
  });
}
export async function getMyEntryWithTagsAction(entryId: string) {
  return authenticatedAction(async user => {
    const entry = await query.getEntryWithTags(user.id, v.validate(v.idSchema, entryId));
    if (!entry) throw new UserFacingError("Tulisannya nggak ketemu.");
    return entry;
  });
}
export async function searchEntriesAction(params: SearchEntriesParams) {
  return authenticatedAction(user => { const data = v.validate(v.searchSchema, params); return query.searchEntries(user.id, data.query, data.page); });
}
export async function getTimelineAction(params: TimelineParams) {
  return authenticatedAction(user => query.getTimeline(user.id, v.validate(v.timelineSchema, params).page));
}
export async function getCalendarEntryDaysAction(params: CalendarQueryParams) {
  return authenticatedAction(user => query.getCalendarEntryDays(user.id, v.validate(v.calendarSchema, params)));
}
export async function getFriendUnlockedEntriesAction(params: FriendEntriesParams) {
  return authenticatedAction(user => { const data = v.validate(v.friendEntriesSchema, params); return query.getFriendUnlockedEntries(user.id, data.friendId, data.page); });
}
export async function getFriendUnlockedEntryByIdAction(params: FriendEntryByIdParams) {
  return authenticatedAction(user => { const data = v.validate(v.friendEntrySchema, params); return query.getFriendUnlockedEntryById(user.id, data.friendId, data.entryId); });
}
