/**
 * Database abstraction layer.
 * - Local dev: SQLite via better-sqlite3
 * - Production (Vercel): Postgres via @vercel/postgres
 *
 * We detect the environment by checking for POSTGRES_URL env var.
 */

import path from 'path';
import fs from 'fs';

const IS_POSTGRES = !!process.env.POSTGRES_URL;

// ─── SQLite (local dev) ───────────────────────────────────────────────────────

function getSQLiteDb() {
  const Database = require('better-sqlite3');
  const DB_DIR = path.join(process.cwd(), 'data');
  const DB_PATH = path.join(DB_DIR, 'proofr.db');

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  initSQLiteSchema(db);
  return db;
}

function initSQLiteSchema(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS startups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      domain TEXT,
      stage TEXT,
      sector TEXT,
      city TEXT,
      founded_year INTEGER,
      description TEXT,
      website TEXT,
      linkedin_url TEXT,
      crunchbase_url TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS founders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      startup_id INTEGER REFERENCES startups(id),
      name TEXT NOT NULL,
      title TEXT,
      email TEXT,
      linkedin_url TEXT,
      education TEXT,
      previous_companies TEXT,
      skills TEXT,
      bio TEXT,
      email_verified INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS user_profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      education TEXT,
      companies TEXT,
      skills TEXT,
      interests TEXT,
      raw_text TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS outreach (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_profile_id INTEGER REFERENCES user_profiles(id),
      founder_id INTEGER REFERENCES founders(id),
      startup_id INTEGER REFERENCES startups(id),
      subject TEXT,
      body TEXT,
      status TEXT DEFAULT 'draft',
      sent_at TEXT,
      reply_received INTEGER DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

let _sqliteDb: any = null;

export function getDb() {
  if (!_sqliteDb) {
    _sqliteDb = getSQLiteDb();
  }
  return _sqliteDb;
}

// ─── Postgres (Vercel production) ────────────────────────────────────────────

let _pgClient: any = null;

export async function getPgDb() {
  if (_pgClient) return _pgClient;
  const { sql } = await import('@vercel/postgres');
  _pgClient = sql;
  await initPgSchema(sql);
  return sql;
}

async function initPgSchema(sql: any) {
  await sql`
    CREATE TABLE IF NOT EXISTS startups (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      domain TEXT,
      stage TEXT,
      sector TEXT,
      city TEXT,
      founded_year INTEGER,
      description TEXT,
      website TEXT,
      linkedin_url TEXT,
      crunchbase_url TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS founders (
      id SERIAL PRIMARY KEY,
      startup_id INTEGER REFERENCES startups(id),
      name TEXT NOT NULL,
      title TEXT,
      email TEXT,
      linkedin_url TEXT,
      education TEXT,
      previous_companies TEXT,
      skills TEXT,
      bio TEXT,
      email_verified INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS user_profiles (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      education TEXT,
      companies TEXT,
      skills TEXT,
      interests TEXT,
      raw_text TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS outreach (
      id SERIAL PRIMARY KEY,
      user_profile_id INTEGER REFERENCES user_profiles(id),
      founder_id INTEGER REFERENCES founders(id),
      startup_id INTEGER REFERENCES startups(id),
      subject TEXT,
      body TEXT,
      status TEXT DEFAULT 'draft',
      sent_at TIMESTAMP,
      reply_received INTEGER DEFAULT 0,
      notes TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `;
}

export { IS_POSTGRES };
