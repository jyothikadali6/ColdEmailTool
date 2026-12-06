import { NextRequest, NextResponse } from 'next/server';
import { IS_POSTGRES, getDb, getPgDb } from '@/lib/db';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { profileId, founderId, subject, body: emailBody } = body;
    if (!profileId || !founderId || !subject || !emailBody) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    let profile: any, founder: any;

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      const pr = await sql`SELECT * FROM user_profiles WHERE id = ${Number(profileId)}`;
      profile = pr.rows[0];
      const fr = await sql`SELECT f.*, s.name AS startup_name FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ${Number(founderId)}`;
      founder = fr.rows[0];
    } else {
      const db = getDb();
      profile = db.prepare('SELECT * FROM user_profiles WHERE id = ?').get(Number(profileId));
      founder = db.prepare(`SELECT f.*, s.name AS startup_name FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?`).get(Number(founderId));
    }

    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    if (!founder) return NextResponse.json({ error: 'Founder not found' }, { status: 404 });

    const toEmail = process.env.TEST_EMAIL_RECIPIENT || profile.email;

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: `"${profile.name}" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: `[TEST SEND] ${subject}`,
        text: `--- TEST SEND (would go to ${founder.email || 'unknown'}) ---\n\n${emailBody}`,
      });
    }

    if (IS_POSTGRES) {
      const sql = await getPgDb();
      await sql`UPDATE outreach SET status = 'sent', sent_at = NOW() WHERE user_profile_id = ${Number(profileId)} AND founder_id = ${Number(founderId)} AND status = 'draft'`;
    } else {
      const db = getDb();
      db.prepare(`UPDATE outreach SET status = 'sent', sent_at = datetime('now') WHERE user_profile_id = ? AND founder_id = ? AND status = 'draft'`).run(Number(profileId), Number(founderId));
    }

    return NextResponse.json({ success: true, sentTo: toEmail, message: `Test email sent to ${toEmail}` });
  } catch (err: any) {
    console.error('send error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
