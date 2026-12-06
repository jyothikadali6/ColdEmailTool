import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { scoreMatch } from '@/lib/matching';
import { generateEmailWithAI } from '@/lib/email-generator';
import type { UserProfile, Founder } from '@/lib/types';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const { profileId, founderId } = await req.json();

    const db = getDb();

    const profile = db
      .prepare('SELECT * FROM user_profiles WHERE id = ?')
      .get(Number(profileId)) as UserProfile | undefined;

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const founder = db
      .prepare(
        `SELECT f.*, s.name AS startup_name, s.sector AS startup_sector, s.city AS startup_city, s.stage AS startup_stage
         FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?`
      )
      .get(Number(founderId)) as Founder | undefined;

    if (!founder) {
      return NextResponse.json({ error: 'Founder not found' }, { status: 404 });
    }

    const groqKey = process.env.GROQ_API_KEY;
    const match = scoreMatch(profile, founder);
    const { subject, body } = await generateEmailWithAI(profile, match, groqKey);

    // Update draft
    db.prepare(
      `UPDATE outreach SET subject = ?, body = ? WHERE user_profile_id = ? AND founder_id = ? AND status = 'draft'`
    ).run(subject, body, profile.id, founder.id);

    return NextResponse.json({ subject, body });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
