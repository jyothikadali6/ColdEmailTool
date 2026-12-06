import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const db = getDb();
    const rows = db
      .prepare(
        `SELECT
           o.*,
           f.name AS founder_name,
           f.title AS founder_title,
           s.name AS startup_name,
           s.city AS startup_city
         FROM outreach o
         JOIN founders f ON o.founder_id = f.id
         JOIN startups s ON o.startup_id = s.id
         ORDER BY o.created_at DESC`
      )
      .all();
    return NextResponse.json({ rows });
  } catch (err: any) {
    console.error('outreach GET error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, notes } = body;

    if (!id) {
      return NextResponse.json({ error: 'id required' }, { status: 400 });
    }

    const db = getDb();

    if (status) {
      db.prepare(`UPDATE outreach SET status = ? WHERE id = ?`).run(status, id);
    }
    if (notes !== undefined) {
      db.prepare(`UPDATE outreach SET notes = ? WHERE id = ?`).run(notes, id);
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
