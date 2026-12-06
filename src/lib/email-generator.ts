import { UserProfile, Founder, MatchResult } from './types';

/**
 * Generates a personalised cold email from match data.
 * Uses rule-based template logic — no external API required.
 */
export function generateEmail(
  user: UserProfile,
  match: MatchResult
): { subject: string; body: string } {
  const { founder, reasons } = match;
  const startupName = founder.startup_name ?? 'your startup';
  const sector = founder.startup_sector ?? 'tech';
  const city = founder.startup_city ?? 'India';

  const userSkills = user.skills
    ? user.skills.split(',').map((s) => s.trim()).slice(0, 3).join(', ')
    : 'software engineering';

  const primaryReason = reasons[0] ?? `work in ${sector}`;
  const secondaryReason = reasons[1] ?? null;

  const openings = [
    `I came across ${startupName} while researching ${sector} startups in ${city} and was genuinely impressed by what you're building.`,
    `${startupName} caught my attention — the work you're doing in ${sector} is exactly the kind of problem I want to be close to.`,
    `I've been following the ${sector} space in ${city} closely, and ${startupName} stands out for the right reasons.`,
  ];

  const opening = openings[Math.floor(Math.random() * openings.length)];

  let connectionParagraph = `I noticed we share some common ground — ${primaryReason.toLowerCase()}.`;
  if (secondaryReason) {
    connectionParagraph += ` ${secondaryReason}.`;
  }

  const valueProp = userSkills
    ? `My background is in ${userSkills}. I'm looking to join a small, ambitious team where I can take real ownership and contribute from day one.`
    : `I'm looking to join a small, ambitious team where I can take real ownership and contribute from day one.`;

  const cta = `Would you be open to a 20-minute call to explore whether there's a fit? Happy to work around your schedule.`;

  const body = `Hi ${founder.name.split(' ')[0]},

${opening}

${connectionParagraph}

${valueProp}

${cta}

Best,
${user.name}`;

  const subject = `Quick note from ${user.name.split(' ')[0]} — ${startupName}`;

  return { subject, body };
}

/**
 * Groq-based AI email generator (free tier).
 * Falls back to rule-based if Groq key not set.
 */
export async function generateEmailWithAI(
  user: UserProfile,
  match: MatchResult,
  groqApiKey?: string
): Promise<{ subject: string; body: string }> {
  if (!groqApiKey) {
    return generateEmail(user, match);
  }

  const { founder, reasons } = match;

  const prompt = `Write a short, genuine cold email (under 150 words) from ${user.name} to ${founder.name}, founder of ${founder.startup_name}.

Sender background:
- Education: ${user.education}
- Previous companies: ${user.companies}
- Skills: ${user.skills}
- Interests: ${user.interests}

Recipient background:
- Role: ${founder.title} at ${founder.startup_name}
- Sector: ${founder.startup_sector}
- Education: ${founder.education}
- Previous companies: ${founder.previous_companies}

Shared connections: ${reasons.join('; ')}

Rules:
- Do not use flattery or generic openers
- Mention one specific shared connection
- End with a soft ask for a 20-minute call
- Write in plain conversational English
- Output only: Subject: <line> and then the email body, nothing else`;

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: 'llama3-8b-8192',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 400,
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      return generateEmail(user, match);
    }

    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content ?? '';

    const subjectMatch = text.match(/Subject:\s*(.+)/i);
    const subject = subjectMatch ? subjectMatch[1].trim() : `Quick note from ${user.name.split(' ')[0]} — ${founder.startup_name}`;
    const body = text.replace(/Subject:\s*.+\n?/i, '').trim();

    return { subject, body };
  } catch {
    return generateEmail(user, match);
  }
}
