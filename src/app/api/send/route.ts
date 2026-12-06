import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { profileId, founderId, subject, body: emailBody } = body;

    if (!profileId || !founderId || !subject || !emailBody) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = getDb();

    // Get user profile for sender details
    const profile = db
      .prepare('SELECT * FROM user_profiles WHERE id = ?')
      .get(Number(profileId)) as any;

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Get founder email
    const founder = db
      .prepare(`SELECT f.*, s.name AS startup_name FROM founders f JOIN startups s ON f.startup_id = s.id WHERE f.id = ?`)
      .get(Number(founderId)) as any;

    if (!founder) {
      return NextResponse.json({ error: 'Founder not found' }, { status: 404 });
    }

    // Determine recipient:
    // Per assignment rules, do NOT email real founders during testing.
    // We send to the user's own email as a test/preview.
    const toEmail = process.env.TEST_EMAIL_RECIPIENT || profile.email;
    const isTestSend = !founder.email || toEmail === profile.email;

    // Configure nodemailer with Gmail service
    // Using `service: 'gmail'` makes Gmail save the email in your Sent folder
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"${profile.name}" <${process.env.SMTP_USER}>`,
        to: toEmail,
        subject: isTestSend ? `[TEST SEND] ${subject}` : subject,
        text: isTestSend
          ? `--- TEST SEND (would go to ${founder.email || 'unknown'}) ---\n\n${emailBody}`
          : emailBody,
      });
    }

    // Update outreach record
    db.prepare(
      `UPDATE outreach
       SET status = 'sent', sent_at = datetime('now')
       WHERE user_profile_id = ? AND founder_id = ?
       ORDER BY created_at DESC
       LIMIT 1`
    ).run(Number(profileId), Number(founderId));

    return NextResponse.json({
      success: true,
      testSend: isTestSend,
      sentTo: toEmail,
      message: isTestSend
        ? `Test email sent to ${toEmail} (simulating email to ${founder.name} at ${founder.startup_name})`
        : `Email sent to ${founder.name}`,
    });
  } catch (err: any) {
    console.error('send error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
