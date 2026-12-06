import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const result = await sql`
        SELECT f.*, s.name AS startup_name, s.domain AS startup_domain, s.stage AS startup_stage,
               s.sector AS startup_sector, s.city AS startup_city, s.description AS startup_description,
               s.website AS startup_website, s.linkedin_url AS startup_linkedin, s.founded_year AS startup_founded_year
        FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ${id}
      `;
      if (!result.rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ founder: result.rows[0] });
    } else {
      const db = getDb();
      const founder = db.prepare(`
        SELECT f.*, s.name AS startup_name, s.domain AS startup_domain, s.stage AS startup_stage,
               s.sector AS startup_sector, s.city AS startup_city, s.description AS startup_description,
               s.website AS startup_website, s.linkedin_url AS startup_linkedin, s.founded_year AS startup_founded_year
        FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?
      `).get(id);
      if (!founder) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({ founder });
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
