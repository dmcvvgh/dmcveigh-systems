// LAYER 3: THE DATABASE
// SQLite stores everything in one file on disk (messages.db). Because it is a
// file, the data survives when the server stops. Variables in memory do not.

const Database = require('better-sqlite3');
const path = require('path');

// Open (or create, if missing) the database file next to this code.
const db = new Database(path.join(__dirname, 'messages.db'));

// Create the table the first time. "IF NOT EXISTS" makes this safe to run
// every time the server starts.
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,      -- unique number, counts up by itself
    content    TEXT NOT NULL,                          -- the message text
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP -- filled in by the database
  )
`);

// Save one message. The ? is a placeholder: the value is passed separately so
// a message like "'); DROP TABLE messages;--" is treated as plain text, never as SQL.
function saveMessage(content) {
  const result = db.prepare('INSERT INTO messages (content) VALUES (?)').run(content);
  return db.prepare('SELECT id, content, created_at FROM messages WHERE id = ?')
    .get(result.lastInsertRowid);
}

// Get every message, newest first.
function getAllMessages() {
  return db.prepare('SELECT id, content, created_at FROM messages ORDER BY id DESC').all();
}

module.exports = { saveMessage, getAllMessages };
