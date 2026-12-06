/**
 * CV / profile text extractor.
 * Parses raw text from a PDF or plain text upload and extracts structured fields.
 */

export interface ExtractedProfile {
  name: string;
  email: string;
  education: string;
  companies: string;
  skills: string;
  interests: string;
}

const EDUCATION_KEYWORDS = [
  'b.tech', 'b.e.', 'btech', 'mtech', 'm.tech', 'mba', 'bsc', 'msc',
  'bachelor', 'master', 'phd', 'iit', 'iim', 'nit', 'bits',
  'university', 'college', 'institute', 'engineering',
];

const SKILLS_KEYWORDS = [
  'python', 'javascript', 'typescript', 'react', 'node', 'java', 'c++',
  'go', 'rust', 'sql', 'postgres', 'mongodb', 'redis', 'aws', 'gcp',
  'azure', 'docker', 'kubernetes', 'ml', 'machine learning', 'ai',
  'deep learning', 'nlp', 'data science', 'product management',
  'product', 'design', 'figma', 'ux', 'marketing', 'sales', 'finance',
  'blockchain', 'web3', 'devops', 'swift', 'kotlin', 'flutter', 'django',
  'fastapi', 'next.js', 'vue', 'angular', 'tensorflow', 'pytorch',
];

const INTEREST_KEYWORDS = [
  'fintech', 'healthtech', 'edtech', 'saas', 'b2b', 'b2c', 'd2c',
  'ecommerce', 'e-commerce', 'climate', 'cleantech', 'deeptech',
  'enterprise', 'consumer', 'marketplace', 'platform', 'infrastructure',
  'gaming', 'media', 'logistics', 'supply chain', 'agriculture', 'agritech',
  'startup', 'venture', 'early stage', 'growth', 'scale',
];

export function extractProfileFromText(raw: string): ExtractedProfile {
  const text = raw;
  const lower = raw.toLowerCase();
  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);

  // --- Name: first non-empty line that looks like a name ---
  const nameLine = lines.find((l) => /^[A-Z][a-z]+ [A-Z][a-z]+/.test(l)) ?? lines[0] ?? '';
  const name = nameLine.replace(/[^a-zA-Z\s]/g, '').trim().slice(0, 50);

  // --- Email ---
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : '';

  // --- Education: lines containing education keywords ---
  const eduLines = lines.filter((l) =>
    EDUCATION_KEYWORDS.some((kw) => l.toLowerCase().includes(kw))
  );
  const education = eduLines.slice(0, 3).join(', ');

  // --- Companies: lines after "Experience" or "Work" headings ---
  const expIdx = lines.findIndex((l) =>
    /^(experience|work experience|employment)/i.test(l)
  );
  const eduIdx = lines.findIndex((l) => /^(education|academic)/i.test(l));

  let companyLines: string[] = [];
  if (expIdx !== -1) {
    const slice = lines.slice(expIdx + 1, expIdx + 20);
    companyLines = slice.filter((l) =>
      /^[A-Z]/.test(l) && l.length < 60 && !/^\d/.test(l)
    );
  }
  const companies = companyLines.slice(0, 4).join(', ');

  // --- Skills: keyword scan ---
  const foundSkills = SKILLS_KEYWORDS.filter((kw) => lower.includes(kw));
  const skills = foundSkills.slice(0, 10).join(', ');

  // --- Interests: keyword scan ---
  const foundInterests = INTEREST_KEYWORDS.filter((kw) => lower.includes(kw));
  const interests = foundInterests.slice(0, 6).join(', ');

  return { name, email, education, companies, skills, interests };
}

/**
 * Uses Groq (free tier) to extract structured profile data from CV text.
 * Falls back to rule-based parser if no API key.
 */
export async function extractProfileWithAI(
  raw: string,
  groqApiKey?: string
): Promise<ExtractedProfile> {
  if (!groqApiKey) {
    return extractProfileFromText(raw);
  }

  const prompt = `Extract structured information from this CV/resume text. Return ONLY valid JSON with these exact keys:
{
  "name": "full name",
  "email": "email address or empty string",
  "education": "comma-separated list of degrees/institutions",
  "companies": "comma-separated list of previous employers",
  "skills": "comma-separated list of technical and soft skills",
  "interests": "comma-separated list of industries or domains they care about"
}

CV text:
${raw.slice(0, 3000)}`;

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
        max_tokens: 500,
        temperature: 0.1,
      }),
    });

    if (!res.ok) return extractProfileFromText(raw);

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return extractProfileFromText(raw);

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      name: parsed.name ?? '',
      email: parsed.email ?? '',
      education: parsed.education ?? '',
      companies: parsed.companies ?? '',
      skills: parsed.skills ?? '',
      interests: parsed.interests ?? '',
    };
  } catch {
    return extractProfileFromText(raw);
  }
}
