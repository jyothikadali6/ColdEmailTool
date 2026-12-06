export interface Startup {
  id: number;
  name: string;
  domain: string;
  stage: string;
  sector: string;
  city: string;
  founded_year: number;
  description: string;
  website: string;
  linkedin_url: string;
  crunchbase_url: string;
  created_at: string;
}

export interface Founder {
  id: number;
  startup_id: number;
  name: string;
  title: string;
  email: string;
  linkedin_url: string;
  education: string;
  previous_companies: string;
  skills: string;
  bio: string;
  email_verified: number;
  created_at: string;
  // joined fields
  startup_name?: string;
  startup_domain?: string;
  startup_stage?: string;
  startup_sector?: string;
  startup_city?: string;
  startup_description?: string;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  education: string;
  companies: string;
  skills: string;
  interests: string;
  raw_text: string;
  created_at: string;
}

export interface Outreach {
  id: number;
  user_profile_id: number;
  founder_id: number;
  startup_id: number;
  subject: string;
  body: string;
  status: 'draft' | 'sent' | 'replied' | 'bounced';
  sent_at: string | null;
  reply_received: number;
  notes: string;
  created_at: string;
  // joined fields
  founder_name?: string;
  founder_title?: string;
  startup_name?: string;
  startup_city?: string;
}

export interface MatchResult {
  founder: Founder;
  score: number;
  reasons: string[];
}
