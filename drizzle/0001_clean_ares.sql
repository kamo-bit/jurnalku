CREATE INDEX IF NOT EXISTS `invite_tokens_inviter_idx` ON `invite_tokens` (`inviter_id`);--> statement-breakpoint
CREATE INDEX IF NOT EXISTS `tags_entry_id_idx` ON `tags` (`entry_id`);--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_delete_entry_tags BEFORE DELETE ON journal_entries
BEGIN
  DELETE FROM tags WHERE entry_id = OLD.id;
END;--> statement-breakpoint
CREATE TRIGGER IF NOT EXISTS jurnalku_delete_user_data BEFORE DELETE ON user
BEGIN
  DELETE FROM tags WHERE entry_id IN (SELECT id FROM journal_entries WHERE user_id = OLD.id);
  DELETE FROM journal_entries WHERE user_id = OLD.id;
  DELETE FROM friendships WHERE inviter_id = OLD.id OR invitee_id = OLD.id;
  DELETE FROM invite_tokens WHERE inviter_id = OLD.id OR lower(invitee_email) = lower(OLD.email);
  DELETE FROM session WHERE user_id = OLD.id;
  DELETE FROM account WHERE user_id = OLD.id;
  DELETE FROM verification WHERE value = OLD.id OR lower(identifier) = lower(OLD.email);
END;
