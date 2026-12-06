import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET() {
  try {
    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const result = await sql`
        SELECT o.*, f.name AS founder_name, f.title AS founder_title, s.name AS startup_name, s.city AS startup_city
        FROM outreach o JOIN founders f ON o.founder_id = f.id JOIN startups s ON o.startup_id = s.id
        ORDER BY o.created_at DESC
      `;
      return NextResponse.json({ rows: result.rows });
    } else {
      const db = getDb();
      const rows = db.prepare(`
        SELECT o.*, f.name AS founder_name, f.title AS founder_title, s.name AS startup_name, s.city AS startup_city
        FROM outreach o JOIN founders f ON o.founder_id = f.id JOIN startups s ON o.startup_id = s.id
        ORDER BY o.created_at DESC
      `).all();
      return NextResponse.json({ rows });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, notes } = body;
    if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      if (status) await sql`UPDATE outreach SET status = ${status} WHERE id = ${id}`;
      if (notes !== undefined) await sql`UPDATE outreach SET notes = ${notes} WHERE id = ${id}`;
    } else {
      const db = getDb();
      if (status) db.prepare(`UPDATE outreach SET status = ? WHERE id = ?`).run(status, id);
      if (notes !== undefined) db.prepare(`UPDATE outreach SET notes = ? WHERE id = ?`).run(notes, id);
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
