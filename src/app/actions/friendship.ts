"use server";

import { authenticatedAction } from "@/lib/action";
import { appUrl, sendEmail } from "@/lib/email";
import { UserFacingError } from "@/lib/errors";
import { validate, inviteSchema, emailInviteSchema, decisionSchema, friendshipIdSchema, cancelSchema, tokenSchema } from "@/lib/validation";
import { createInviteToken, decideInvite, removeFriendship, cancelInviteByToken, getFriendsList, getPendingInvitesTokens, getInviteTokenDetails, getValidInviteToken, getReadableAuthors } from "@/lib/db/queries/friends";
import type { CreateInviteLinkInput, SendInviteEmailInput, AcceptInviteInput, RejectInviteInput, RemoveFriendInput, CancelInviteInput } from "@/lib/contracts/friendship";

export async function createInviteLinkAction(input: CreateInviteLinkInput) {
  return authenticatedAction(async user => {
    const { email } = validate(inviteSchema, input);
    const token = await createInviteToken(user.id, email);
    return { token, url: appUrl("/invite/" + token) };
  });
}
export async function sendInviteEmailAction(input: SendInviteEmailInput) {
  return authenticatedAction(async user => {
    const { email } = validate(emailInviteSchema, input);
    if (email === user.email.toLowerCase()) throw new UserFacingError("Pakai email teman yang mau kamu undang, ya.");
    const token = await createInviteToken(user.id, email);
    try {
      await sendEmail({ to: email, subject: user.name + " mengundangmu ke Jurnalku",
        text: user.name + " ngajak kamu baca cerita yang dibagikan. Masuk pakai email ini, lalu buka " + appUrl("/invite/" + token) + "\n\nUndangannya berlaku 72 jam dan cuma bisa dipakai sekali." });
    } catch (error) {
      const record = await getValidInviteToken(token);
      if (record) await cancelInviteByToken(user.id, record.id);
      throw error;
    }
    return null;
  });
}
export async function acceptInviteAction(input: AcceptInviteInput) {
  return authenticatedAction(async user => { await decideInvite(validate(decisionSchema, input).token, user, "ACCEPTED"); return null; });
}
export async function rejectInviteAction(input: RejectInviteInput) {
  return authenticatedAction(async user => { await decideInvite(validate(decisionSchema, input).token, user, "REJECTED"); return null; });
}
export async function removeFriendAction(input: RemoveFriendInput) {
  return authenticatedAction(async user => { await removeFriendship(user.id, validate(friendshipIdSchema, input).friendshipId); return null; });
}
export async function cancelInviteAction(input: CancelInviteInput) {
  return authenticatedAction(async user => {
    const data = validate(cancelSchema, input);
    if (data.tokenId) await cancelInviteByToken(user.id, data.tokenId);
    else await removeFriendship(user.id, data.friendshipId!);
    return null;
  });
}
export async function getMyFriends() { return authenticatedAction(user => getFriendsList(user.id)); }
export async function getMyReadableAuthors() { return authenticatedAction(user => getReadableAuthors(user.id)); }
export async function getPendingInvites() { return authenticatedAction(user => getPendingInvitesTokens(user.id)); }
export async function getInviteTokenDetailsAction(token: string) {
  return authenticatedAction(async user => {
    const details = await getInviteTokenDetails(validate(tokenSchema, token));
    if (!details) throw new UserFacingError("Undangannya sudah dipakai, dibatalkan, atau waktunya habis. Minta link baru ke temanmu, ya.");
    return { inviterId: details.inviterId, inviterName: details.inviterName,
      wrongAccount: !!details.inviteeEmail && details.inviteeEmail.toLowerCase() !== user.email.toLowerCase(),
      needsVerification: !!details.inviteeEmail && !user.emailVerified };
  });
}
