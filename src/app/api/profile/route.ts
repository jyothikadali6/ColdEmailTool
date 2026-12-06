import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, education, companies, skills, interests } = body;

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const result = await sql`
        INSERT INTO user_profiles (name, email, education, companies, skills, interests)
        VALUES (${name}, ${email}, ${education||''}, ${companies||''}, ${skills||''}, ${interests||''})
        RETURNING id
      `;
      return NextResponse.json({ id: result.rows[0].id });
    } else {
      const db = getDb();
      const result = db.prepare(
        `INSERT INTO user_profiles (name, email, education, companies, skills, interests)
         VALUES (@name, @email, @education, @companies, @skills, @interests)`
      ).run({ name, email, education: education||'', companies: companies||'', skills: skills||'', interests: interests||'' });
      return NextResponse.json({ id: result.lastInsertRowid });
    }
  } catch (err: any) {
    console.error('profile POST error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const result = await sql`SELECT * FROM user_profiles ORDER BY created_at DESC`;
      return NextResponse.json({ profiles: result.rows });
    } else {
      const db = getDb();
      const profiles = db.prepare('SELECT * FROM user_profiles ORDER BY created_at DESC').all();
      return NextResponse.json({ profiles });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
