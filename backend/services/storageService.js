/**
 * STORAGE LAYER — SingleStore (MySQL-compatible)
 * Stores notes, embeddings, and search indexes.
 * Falls back to in-memory store if SingleStore is not configured.
 */

import mysql from "mysql2/promise";
import crypto from "crypto";

// ─── In-Memory Fallback Store ─────────────────────────────────────────────────
const memoryStore = new Map();

// ─── SingleStore Connection Pool ──────────────────────────────────────────────
let pool = null;

async function getPool() {
  if (!process.env.SINGLESTORE_HOST) {
    return null; // Use memory fallback
  }

  if (!pool) {
    pool = mysql.createPool({
      host: process.env.SINGLESTORE_HOST,
      port: process.env.SINGLESTORE_PORT || 3306,
      user: process.env.SINGLESTORE_USER,
      password: process.env.SINGLESTORE_PASSWORD,
      database: process.env.SINGLESTORE_DATABASE || "notes_db",
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      ssl: "amazon", // Enable SSL for SingleStore Cloud
    });
  }
  return pool;
}

// ─── Database Initialization ──────────────────────────────────────────────────
export async function initDatabase() {
  const pool = await getPool();
  if (!pool) {
    console.log("📝 Using in-memory storage (SingleStore not configured)");
    return;
  }

  const conn = await pool.getConnection();
  try {
    // Create the notes table with SingleStore's columnar storage
    await conn.execute(`
      CREATE TABLE IF NOT EXISTS notes (
        id VARCHAR(36) PRIMARY KEY,
        user_id VARCHAR(36),
        title VARCHAR(500),
        original_image_url TEXT,
        transcribed_text LONGTEXT,
        digital_notes LONGTEXT,
        summary TEXT,
        tags JSON,
        created_at DATETIME DEFAULT NOW(),
        updated_at DATETIME DEFAULT NOW() ON UPDATE NOW(),
        SORT KEY (created_at),
        FULLTEXT (transcribed_text, digital_notes, summary)
      )
    `);
    console.log("✅ SingleStore: notes table ready");
  } catch (err) {
    console.error("❌ SingleStore init error:", err.message);
  } finally {
    conn.release();
  }
}

// ─── CRUD Operations ──────────────────────────────────────────────────────────

/**
 * Save a processed note to storage
 */
export async function saveNote(noteData) {
  const id = crypto.randomUUID();
  const record = {
    id,
    ...noteData,
    tags: Array.isArray(noteData.tags) ? noteData.tags : [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const pool = await getPool();

  if (!pool) {
    // In-memory fallback
    memoryStore.set(id, record);
    console.log(`💾 Saved to memory: ${id}`);
    return record;
  }

  const conn = await pool.getConnection();
  try {
    await conn.execute(
      `INSERT INTO notes (id, user_id, title, original_image_url, transcribed_text, digital_notes, summary, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        noteData.userId || "anonymous",
        noteData.title || "Untitled Note",
        noteData.originalImageUrl || null,
        noteData.transcribedText,
        noteData.digitalNotes,
        noteData.summary,
        JSON.stringify(record.tags),
      ]
    );
    console.log(`💾 Saved to SingleStore: ${id}`);
    return record;
  } finally {
    conn.release();
  }
}

/**
 * Retrieve all notes (optionally filtered by user)
 */
export async function getNotes(userId = null, limit = 50, offset = 0) {
  const pool = await getPool();

  if (!pool) {
    // In-memory fallback
    let notes = Array.from(memoryStore.values());
    if (userId) notes = notes.filter((n) => n.userId === userId);
    notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return notes.slice(offset, offset + limit);
  }

  const conn = await pool.getConnection();
  try {
    const query = userId
      ? "SELECT * FROM notes WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?"
      : "SELECT * FROM notes ORDER BY created_at DESC LIMIT ? OFFSET ?";
    const params = userId ? [userId, limit, offset] : [limit, offset];
    const [rows] = await conn.execute(query, params);
    return rows.map((r) => ({ ...r, tags: JSON.parse(r.tags || "[]") }));
  } finally {
    conn.release();
  }
}

/**
 * Get a single note by ID
 */
export async function getNoteById(id) {
  const pool = await getPool();

  if (!pool) {
    return memoryStore.get(id) || null;
  }

  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.execute("SELECT * FROM notes WHERE id = ?", [id]);
    if (!rows.length) return null;
    const row = rows[0];
    return { ...row, tags: JSON.parse(row.tags || "[]") };
  } finally {
    conn.release();
  }
}

/**
 * Full-text search across notes (SingleStore FULLTEXT index)
 */
export async function searchNotes(query, userId = null) {
  const pool = await getPool();

  if (!pool) {
    // In-memory simple search
    const lower = query.toLowerCase();
    let notes = Array.from(memoryStore.values());
    if (userId) notes = notes.filter((n) => n.userId === userId);
    return notes.filter(
      (n) =>
        (n.transcribedText || "").toLowerCase().includes(lower) ||
        (n.digitalNotes || "").toLowerCase().includes(lower) ||
        (n.summary || "").toLowerCase().includes(lower) ||
        (n.title || "").toLowerCase().includes(lower)
    );
  }

  const conn = await pool.getConnection();
  try {
    const sql = userId
      ? "SELECT * FROM notes WHERE MATCH(transcribed_text, digital_notes, summary) AGAINST(? IN BOOLEAN MODE) AND user_id = ? LIMIT 20"
      : "SELECT * FROM notes WHERE MATCH(transcribed_text, digital_notes, summary) AGAINST(? IN BOOLEAN MODE) LIMIT 20";
    const params = userId ? [query, userId] : [query];
    const [rows] = await conn.execute(sql, params);
    return rows.map((r) => ({ ...r, tags: JSON.parse(r.tags || "[]") }));
  } finally {
    conn.release();
  }
}

/**
 * Delete a note by ID
 */
export async function deleteNote(id) {
  const pool = await getPool();
  if (!pool) {
    return memoryStore.delete(id);
  }
  const conn = await pool.getConnection();
  try {
    await conn.execute("DELETE FROM notes WHERE id = ?", [id]);
    return true;
  } finally {
    conn.release();
  }
}
