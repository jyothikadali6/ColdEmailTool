import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { rankFounders } from '@/lib/matching';
import type { UserProfile, Founder } from '@/lib/types';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const profileId = searchParams.get('profile');

    if (!profileId) {
      return NextResponse.json({ error: 'profile param required' }, { status: 400 });
    }

    const db = getDb();

    const profile = db
      .prepare('SELECT * FROM user_profiles WHERE id = ?')
      .get(Number(profileId)) as UserProfile | undefined;

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    const founders = db
      .prepare(
        `SELECT
           f.*,
           s.name AS startup_name,
           s.domain AS startup_domain,
           s.stage AS startup_stage,
           s.sector AS startup_sector,
           s.city AS startup_city,
           s.description AS startup_description,
           s.website AS startup_website,
           s.linkedin_url AS startup_linkedin
         FROM founders f
         JOIN startups s ON f.startup_id = s.id
         ORDER BY f.id`
      )
      .all() as Founder[];

    const ranked = rankFounders(profile, founders);

    // Deduplicate by founder ID (profile may have been created multiple times)
    const seen = new Set<number>();
    const unique = ranked.filter((m) => {
      if (seen.has(m.founder.id)) return false;
      seen.add(m.founder.id);
      return true;
    });

    return NextResponse.json({ matches: unique.slice(0, 30) });
  } catch (err: any) {
    console.error('matches error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
