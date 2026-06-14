export interface CreateInviteLinkInput {
    email?: string;
}

export interface SendInviteEmailInput {
    email: string;
}

export interface AcceptInviteInput {
    token: string;
}

export interface RejectInviteInput {
    token: string;
}

export interface RemoveFriendInput {
    friendshipId: string;
}

export interface CancelInviteInput {
    tokenId?: string;
    friendshipId?: string;
}
