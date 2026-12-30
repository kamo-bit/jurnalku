-- Enforce references on databases created before user foreign keys existed.
-- In particular, a request racing account deletion must not recreate orphan data.
CREATE TRIGGER IF NOT EXISTS jurnalku_entry_user_insert BEFORE INSERT ON journal_entries
WHEN NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.user_id)
BEGIN SELECT RAISE(ABORT, 'Journal owner does not exist'); END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_entry_user_update BEFORE UPDATE OF user_id ON journal_entries
WHEN NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.user_id)
BEGIN SELECT RAISE(ABORT, 'Journal owner does not exist'); END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_invite_user_insert BEFORE INSERT ON invite_tokens
WHEN NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.inviter_id)
BEGIN SELECT RAISE(ABORT, 'Inviter does not exist'); END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_invite_user_update BEFORE UPDATE OF inviter_id ON invite_tokens
WHEN NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.inviter_id)
BEGIN SELECT RAISE(ABORT, 'Inviter does not exist'); END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_friend_users_insert BEFORE INSERT ON friendships
WHEN NEW.inviter_id = NEW.invitee_id OR NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.inviter_id)
OR NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.invitee_id)
BEGIN SELECT RAISE(ABORT, 'Invalid journal reader'); END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_friend_users_update BEFORE UPDATE OF inviter_id, invitee_id ON friendships
WHEN NEW.inviter_id = NEW.invitee_id OR NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.inviter_id)
OR NOT EXISTS (SELECT 1 FROM user WHERE id = NEW.invitee_id)
BEGIN SELECT RAISE(ABORT, 'Invalid journal reader'); END;
