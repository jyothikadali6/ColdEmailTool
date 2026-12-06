import path from 'path';
import fs from 'fs';

export const IS_POSTGRES = !!process.env.POSTGRES_URL;

// ─── SQLite (local dev) ───────────────────────────────────────────────────────

let _sqliteDb: any = null;

export function getDb() {
  if (_sqliteDb) return _sqliteDb;
  const Database = require('better-sqlite3');
  const DB_DIR = path.join(process.cwd(), 'data');
  const DB_PATH = path.join(DB_DIR, 'proofr.db');
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  _sqliteDb = new Database(DB_PATH);
  _sqliteDb.pragma('journal_mode = WAL');
  _sqliteDb.pragma('foreign_keys = ON');
  initSQLiteSchema(_sqliteDb);
  return _sqliteDb;
}

function initSQLiteSchema(db: any) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS startups (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, domain TEXT, stage TEXT, sector TEXT, city TEXT, founded_year INTEGER, description TEXT, website TEXT, linkedin_url TEXT, crunchbase_url TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS founders (id INTEGER PRIMARY KEY AUTOINCREMENT, startup_id INTEGER REFERENCES startups(id), name TEXT NOT NULL, title TEXT, email TEXT, linkedin_url TEXT, education TEXT, previous_companies TEXT, skills TEXT, bio TEXT, email_verified INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS user_profiles (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, education TEXT, companies TEXT, skills TEXT, interests TEXT, raw_text TEXT, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS outreach (id INTEGER PRIMARY KEY AUTOINCREMENT, user_profile_id INTEGER REFERENCES user_profiles(id), founder_id INTEGER REFERENCES founders(id), startup_id INTEGER REFERENCES startups(id), subject TEXT, body TEXT, status TEXT DEFAULT 'draft', sent_at TEXT, reply_received INTEGER DEFAULT 0, notes TEXT, created_at TEXT DEFAULT (datetime('now')));
  `);
}

// ─── Postgres / Neon (Vercel production) ─────────────────────────────────────

let _neon: any = null;

export async function getPgDb() {
  if (_neon) return _neon;
  const { neon } = await import('@neondatabase/serverless');
  _neon = neon(process.env.POSTGRES_URL!);
  await initPgSchema(_neon);
  return _neon;
}

async function initPgSchema(sql: any) {
  await sql`CREATE TABLE IF NOT EXISTS startups (id SERIAL PRIMARY KEY, name TEXT NOT NULL, domain TEXT, stage TEXT, sector TEXT, city TEXT, founded_year INTEGER, description TEXT, website TEXT, linkedin_url TEXT, crunchbase_url TEXT, created_at TIMESTAMP DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS founders (id SERIAL PRIMARY KEY, startup_id INTEGER REFERENCES startups(id), name TEXT NOT NULL, title TEXT, email TEXT, linkedin_url TEXT, education TEXT, previous_companies TEXT, skills TEXT, bio TEXT, email_verified INTEGER DEFAULT 0, created_at TIMESTAMP DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS user_profiles (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, education TEXT, companies TEXT, skills TEXT, interests TEXT, raw_text TEXT, created_at TIMESTAMP DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS outreach (id SERIAL PRIMARY KEY, user_profile_id INTEGER REFERENCES user_profiles(id), founder_id INTEGER REFERENCES founders(id), startup_id INTEGER REFERENCES startups(id), subject TEXT, body TEXT, status TEXT DEFAULT 'draft', sent_at TIMESTAMP, reply_received INTEGER DEFAULT 0, notes TEXT, created_at TIMESTAMP DEFAULT NOW())`;

  // Seed if empty
  const rows = await sql`SELECT COUNT(*) as count FROM startups`;
  if (parseInt(rows[0].count) === 0) {
    await seedPg(sql);
  }
}

async function seedPg(sql: any) {
  console.log('Seeding Postgres...');
  const { default: seedData } = await import('./seed-data');
  for (const s of seedData) {
    const result = await sql`
      INSERT INTO startups (name, domain, stage, sector, city, founded_year, description, website, linkedin_url, crunchbase_url)
      VALUES (${s.name}, ${s.domain}, ${s.stage}, ${s.sector}, ${s.city}, ${s.founded_year}, ${s.description}, ${s.website}, ${s.linkedin_url}, ${s.crunchbase_url})
      RETURNING id
    `;
    const startupId = result[0].id;
    for (const f of s.founders) {
      await sql`
        INSERT INTO founders (startup_id, name, title, email, linkedin_url, education, previous_companies, skills, bio, email_verified)
        VALUES (${startupId}, ${f.name}, ${f.title}, ${f.email}, ${f.linkedin_url}, ${f.education}, ${f.previous_companies}, ${f.skills}, ${f.bio}, ${f.email_verified})
      `;
    }
  }
  console.log('Seeded successfully');
}
