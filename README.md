# Proofr — Cold Outreach for Indian Startups

A cold-emailing tool for startup job seekers targeting India's startup ecosystem. Upload your CV, get matched with relevant founders, review personalised emails, and track your outreach.

## Stack

- **Frontend/Backend**: Next.js 14 (App Router, API routes)
- **Database**: SQLite via `better-sqlite3` (zero-setup, file-based)
- **AI**: Groq free tier (llama3-8b) for CV parsing and email generation — falls back to rule-based logic without an API key
- **Email sending**: Nodemailer with any SMTP provider (Gmail works)
- **UI**: Tailwind CSS, Lucide icons

## Setup

### 1. Prerequisites

- Node.js 18+ ([nodejs.org](https://nodejs.org))

### 2. Install

```bash
git clone https://github.com/your-username/proofr
cd proofr
npm install
```

### 3. Configure (optional)

Copy `.env.local` and fill in values:

```bash
# Optional: free Groq API key from https://console.groq.com
GROQ_API_KEY=your_key_here

# Optional: SMTP for test emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=you@gmail.com
SMTP_PASS=your_app_password
```

No keys are required to run the app. Without them, CV parsing uses a regex extractor and emails are generated from templates.

### 4. Seed the database

```bash
node scripts/seed-db.js
```

This creates `data/proofr.db` with 30 Indian startups and ~40 founders.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Flow

1. **Profile** (`/onboard`) — Upload CV (PDF/TXT) or fill the form. Extracted fields: education, companies, skills, interests.
2. **Matches** (`/matches`) — Ranked list of founders from the Indian startup database. Scoring is based on skill overlap, education, shared companies, and domain interests.
3. **Compose** (`/compose`) — Personalised email draft for each selected founder. Edit, regenerate, or send.
4. **Track** (`/dashboard`) — See every email sent, update status (Draft/Sent/Replied/Bounced), add notes.

## Email sending

All sends during development go to `TEST_EMAIL_RECIPIENT` or the user's own email — **not to real founders**. SMTP config is optional; without it, the email is saved as "sent" in the database only.

## Database

SQLite file at `data/proofr.db`. Never committed to git.

Schema:
- `startups` — 30 Indian startups across fintech, SaaS, edtech, AI, D2C, logistics, climate, agritech
- `founders` — 40+ founders with education, previous companies, skills, bios
- `user_profiles` — user CV data
- `outreach` — email drafts and send history

## Startup database sourcing

Sources: Tracxn, YourStory, Inc42, LinkedIn, Crunchbase (all public data). Selection criteria:
- Series A and above (or bootstrapped/profitable)
- Founded in India, headquartered in India
- Active and growing
- Diverse across sectors and cities (Bangalore, Mumbai, Delhi, Chennai, Hyderabad)

See methodology doc for founder email finding approach and verification costs.

## No API keys required

The app runs fully offline (except SMTP sends). Rule-based CV parsing and email templates require zero external calls.

