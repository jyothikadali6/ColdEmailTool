import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { rankFounders, scoreMatch } from '@/lib/matching';
import { generateEmailWithAI } from '@/lib/email-generator';
import type { UserProfile, Founder } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profile');
    const foundersParam = searchParams.get('founders');

    if (!profileId || !foundersParam) {
      return NextResponse.json({ error: 'profile and founders params required' }, { status: 400 });
    }

    const founderIds = foundersParam.split(',').map(Number).filter(Boolean);
    const db = getDb();

    const profile = db
      .prepare('SELECT * FROM user_profiles WHERE id = ?')
      .get(Number(profileId)) as UserProfile | undefined;

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const groqKey = process.env.GROQ_API_KEY;

    const drafts = await Promise.all(
      founderIds.map(async (fid) => {
        const founder = db
          .prepare(
            `SELECT
               f.*,
               s.name AS startup_name,
               s.domain AS startup_domain,
               s.stage AS startup_stage,
               s.sector AS startup_sector,
               s.city AS startup_city,
               s.description AS startup_description
             FROM founders f
             JOIN startups s ON f.startup_id = s.id
             WHERE f.id = ?`
          )
          .get(fid) as Founder | undefined;

        if (!founder) return null;

        const match = scoreMatch(profile, founder);
        const { subject, body } = await generateEmailWithAI(profile, match, groqKey);

        // Save draft to outreach table
        db.prepare(
          `INSERT INTO outreach (user_profile_id, founder_id, startup_id, subject, body, status)
           VALUES (?, ?, ?, ?, ?, 'draft')`
        ).run(profile.id, founder.id, founder.startup_id, subject, body);

        return {
          founderId: founder.id,
          founderName: founder.name,
          founderTitle: founder.title,
          startupName: founder.startup_name,
          startupSector: founder.startup_sector,
          subject,
          body,
          reasons: match.reasons,
        };
      })
    );

    return NextResponse.json({ drafts: drafts.filter(Boolean) });
  } catch (err: any) {
    console.error('compose error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
