import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';
import { scoreMatch } from '@/lib/matching';
import { generateEmailWithAI } from '@/lib/email-generator';
import type { UserProfile, Founder } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profile');
    const foundersParam = searchParams.get('founders');
    if (!profileId || !foundersParam) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

    const founderIds = foundersParam.split(',').map(Number).filter(Boolean);
    const groqKey = process.env.GROQ_API_KEY;

    let profile: UserProfile | undefined;

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const pr = await sql`SELECT * FROM user_profiles WHERE id = ${Number(profileId)}`;
      profile = pr.rows[0] as UserProfile;
      if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

      const drafts = await Promise.all(founderIds.map(async (fid) => {
        const fr = await sql`
          SELECT f.*, s.name AS startup_name, s.stage AS startup_stage, s.sector AS startup_sector, s.city AS startup_city, s.description AS startup_description
          FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ${fid}
        `;
        const founder = fr.rows[0] as Founder;
        if (!founder) return null;
        const match = scoreMatch(profile!, founder);
        const { subject, body } = await generateEmailWithAI(profile!, match, groqKey);
        await sql`INSERT INTO outreach (user_profile_id, founder_id, startup_id, subject, body, status) VALUES (${profile!.id}, ${founder.id}, ${founder.startup_id}, ${subject}, ${body}, 'draft')`;
        return { founderId: founder.id, founderName: founder.name, founderTitle: founder.title, startupName: founder.startup_name, startupSector: founder.startup_sector, subject, body, reasons: match.reasons };
      }));
      return NextResponse.json({ drafts: drafts.filter(Boolean) });

    } else {
      const db = getDb();
      profile = db.prepare('SELECT * FROM user_profiles WHERE id = ?').get(Number(profileId)) as UserProfile;
      if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

      const drafts = await Promise.all(founderIds.map(async (fid) => {
        const founder = db.prepare(`
          SELECT f.*, s.name AS startup_name, s.stage AS startup_stage, s.sector AS startup_sector, s.city AS startup_city, s.description AS startup_description
          FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?
        `).get(fid) as Founder;
        if (!founder) return null;
        const match = scoreMatch(profile!, founder);
        const { subject, body } = await generateEmailWithAI(profile!, match, groqKey);
        db.prepare(`INSERT INTO outreach (user_profile_id, founder_id, startup_id, subject, body, status) VALUES (?, ?, ?, ?, ?, 'draft')`).run(profile!.id, founder.id, founder.startup_id, subject, body);
        return { founderId: founder.id, founderName: founder.name, founderTitle: founder.title, startupName: founder.startup_name, startupSector: founder.startup_sector, subject, body, reasons: match.reasons };
      }));
      return NextResponse.json({ drafts: drafts.filter(Boolean) });
    }
  } catch (err: any) {
    console.error('compose error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
