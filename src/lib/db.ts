import Database from "better-sqlite3";
import path from "node:path";
import fs from "node:fs";

let _db: Database.Database | null = null;

function getDbPath(): string {
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return path.join(dir, "rvp90.db");
}

export function db(): Database.Database {
  if (_db) return _db;
  const file = getDbPath();
  const d = new Database(file);
  d.pragma("journal_mode = WAL");
  d.pragma("foreign_keys = ON");
  migrate(d);
  _db = d;
  return d;
}

function migrate(d: Database.Database) {
  d.exec(`
    CREATE TABLE IF NOT EXISTS daily_entries (
      date TEXT PRIMARY KEY,
      wake_4am INTEGER NOT NULL DEFAULT 0,
      bible INTEGER NOT NULL DEFAULT 0,
      workout INTEGER NOT NULL DEFAULT 0,
      reading INTEGER NOT NULL DEFAULT 0,
      product_knowledge INTEGER NOT NULL DEFAULT 0,
      contacts INTEGER NOT NULL DEFAULT 0,
      appts_set INTEGER NOT NULL DEFAULT 0,
      appts_held INTEGER NOT NULL DEFAULT 0,
      policies_written INTEGER NOT NULL DEFAULT 0,
      premium_written REAL NOT NULL DEFAULT 0,
      recruits INTEGER NOT NULL DEFAULT 0,
      licenses_passed INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS recruits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date_recruited TEXT NOT NULL,
      warm_market_size INTEGER NOT NULL DEFAULT 0,
      warm_market_contacted INTEGER NOT NULL DEFAULT 0,
      appts_held INTEGER NOT NULL DEFAULT 0,
      policies_written INTEGER NOT NULL DEFAULT 0,
      recruits_pulled INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'Active',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      period_start TEXT NOT NULL,
      period_end TEXT NOT NULL,
      wins TEXT NOT NULL DEFAULT '',
      misses TEXT NOT NULL DEFAULT '',
      fixes TEXT NOT NULL DEFAULT '',
      recommit TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(type, period_start)
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      rvp_target_date TEXT,
      start_date TEXT
    );

    INSERT OR IGNORE INTO settings (id, rvp_target_date, start_date) VALUES (1, NULL, NULL);
  `);
}
