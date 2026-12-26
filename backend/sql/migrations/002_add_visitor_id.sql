-- Rows created before visitors were tracked keep NULL and are never returned.
ALTER TABLE conversations
  ADD COLUMN visitor_id CHAR(32) CHARACTER SET ascii NULL AFTER id,
  ADD INDEX idx_conversations_visitor (visitor_id, id);
