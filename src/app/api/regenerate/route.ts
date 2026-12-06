import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';
import { scoreMatch } from '@/lib/matching';
import { generateEmailWithAI } from '@/lib/email-generator';
import type { UserProfile, Founder } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { profileId, founderId } = await req.json();
    let profile: UserProfile | undefined, founder: Founder | undefined;

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const pr = await sql`SELECT * FROM user_profiles WHERE id = ${Number(profileId)}`;
      profile = pr.rows[0] as UserProfile;
      const fr = await sql`SELECT f.*, s.name AS startup_name, s.sector AS startup_sector, s.city AS startup_city, s.stage AS startup_stage FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ${Number(founderId)}`;
      founder = fr.rows[0] as Founder;
    } else {
      const db = getDb();
      profile = db.prepare('SELECT * FROM user_profiles WHERE id = ?').get(Number(profileId)) as UserProfile;
      founder = db.prepare(`SELECT f.*, s.name AS startup_name, s.sector AS startup_sector, s.city AS startup_city, s.stage AS startup_stage FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?`).get(Number(founderId)) as Founder;
    }

    if (!profile || !founder) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const groqKey = process.env.GROQ_API_KEY;
    const match = scoreMatch(profile, founder);
    const { subject, body } = await generateEmailWithAI(profile, match, groqKey);

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      await sql`UPDATE outreach SET subject = ${subject}, body = ${body} WHERE user_profile_id = ${profile.id} AND founder_id = ${founder.id} AND status = 'draft'`;
    } else {
      const db = getDb();
      db.prepare(`UPDATE outreach SET subject = ?, body = ? WHERE user_profile_id = ? AND founder_id = ? AND status = 'draft'`).run(subject, body, profile.id, founder.id);
    }

    return NextResponse.json({ subject, body });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
