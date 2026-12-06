import { UserProfile, Founder, MatchResult } from './types';

function tokenize(text: string): Set<string> {
  if (!text) return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2)
  );
}

function overlap(a: Set<string>, b: Set<string>): string[] {
  return [...a].filter((x) => b.has(x));
}

/**
 * Score a founder against a user profile.
 * Returns a score 0–100 and an array of human-readable reasons.
 */
export function scoreMatch(user: UserProfile, founder: Founder): MatchResult {
  const reasons: string[] = [];
  let score = 0;

  const userSkills = tokenize(user.skills);
  const userEdu = tokenize(user.education);
  const userCompanies = tokenize(user.companies);
  const userInterests = tokenize(user.interests);

  const founderSkills = tokenize(founder.skills);
  const founderEdu = tokenize(founder.education);
  const founderPrevCo = tokenize(founder.previous_companies);
  const founderBio = tokenize(founder.bio);

  // --- Skills overlap (max 35 pts) ---
  const skillMatch = overlap(userSkills, founderSkills);
  if (skillMatch.length > 0) {
    const pts = Math.min(35, skillMatch.length * 8);
    score += pts;
    reasons.push(`Shared skills: ${skillMatch.slice(0, 3).join(', ')}`);
  }

  // --- Education overlap (max 25 pts) ---
  const eduMatch = overlap(userEdu, founderEdu);
  if (eduMatch.length > 0) {
    const pts = Math.min(25, eduMatch.length * 10);
    score += pts;
    reasons.push(`Similar educational background: ${eduMatch.slice(0, 2).join(', ')}`);
  }

  // --- Previous company overlap (max 20 pts) ---
  const coMatch = overlap(userCompanies, founderPrevCo);
  if (coMatch.length > 0) {
    const pts = Math.min(20, coMatch.length * 10);
    score += pts;
    reasons.push(`Both worked at: ${coMatch.slice(0, 2).join(', ')}`);
  }

  // --- Interest / sector overlap (max 20 pts) ---
  const interestMatch = overlap(userInterests, founderBio);
  if (interestMatch.length > 0) {
    const pts = Math.min(20, interestMatch.length * 5);
    score += pts;
    reasons.push(`Shared interest in: ${interestMatch.slice(0, 3).join(', ')}`);
  }

  // Clamp and add base relevance
  score = Math.min(100, Math.max(5, score));

  if (reasons.length === 0) {
    reasons.push(`${founder.startup_name} is active in your areas of interest`);
  }

  return { founder, score, reasons };
}

export function rankFounders(user: UserProfile, founders: Founder[]): MatchResult[] {
  return founders
    .map((f) => scoreMatch(user, f))
    .sort((a, b) => b.score - a.score);
}
