const { pool } = require('../config/database');

// Normalizes DB rows to the API shape used by controllers/frontend.
const mapConversationRow = row => ({
  id: Number(row.id),
  role: row.role,
  content: row.content,
  createdAt: row.created_at,
});

// Returns one visitor's full conversation history in chronological order.
const getAllConversations = async visitorId => {
  const [rows] = await pool.query(
    `SELECT id, role, content, created_at
     FROM conversations
     WHERE visitor_id = ?
     ORDER BY id ASC`,
    [visitorId]
  );

  return rows.map(mapConversationRow);
};

// Returns recent messages for LLM context with a bounded safety limit.
const getRecentConversations = async (visitorId, limit = 20) => {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 100)) : 20;

  const [rows] = await pool.query(
    `SELECT id, role, content, created_at
     FROM conversations
     WHERE visitor_id = ?
     ORDER BY id DESC
     LIMIT ?`,
    [visitorId, safeLimit]
  );

  return rows.reverse().map(mapConversationRow);
};

// Persists one message and returns the inserted record.
const createConversation = async ({ visitorId, role, content }) => {
  const [result] = await pool.query(
    `INSERT INTO conversations (visitor_id, role, content)
     VALUES (?, ?, ?)`,
    [visitorId, role, content]
  );

  const [rows] = await pool.query(
    `SELECT id, role, content, created_at
     FROM conversations
     WHERE id = ?
     LIMIT 1`,
    [result.insertId]
  );

  return mapConversationRow(rows[0]);
};

// Returns recent user-only messages to infer stable profile hints (for example, name).
const getRecentUserMessages = async (visitorId, limit = 200) => {
  const safeLimit = Number.isFinite(limit) ? Math.max(1, Math.min(limit, 500)) : 200;

  const [rows] = await pool.query(
    `SELECT id, role, content, created_at
     FROM conversations
     WHERE visitor_id = ? AND role = 'user'
     ORDER BY id DESC
     LIMIT ?`,
    [visitorId, safeLimit]
  );

  return rows.map(mapConversationRow);
};

module.exports = {
  getAllConversations,
  getRecentConversations,
  createConversation,
  getRecentUserMessages,
};