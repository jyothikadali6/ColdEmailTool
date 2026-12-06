/**
 * Seed database with Indian startup data.
 * Run: node scripts/seed-db.js
 *
 * Sources: Tracxn, YourStory, Inc42, LinkedIn, Crunchbase (public data)
 * Email format guesses are illustrative — see methodology doc for real approach.
 */

const path = require('path');
const fs = require('fs');

// Bootstrap DB
const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'proofr.db');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const Database = require('better-sqlite3');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Init schema
db.exec(`
  CREATE TABLE IF NOT EXISTS startups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    domain TEXT,
    stage TEXT,
    sector TEXT,
    city TEXT,
    founded_year INTEGER,
    description TEXT,
    website TEXT,
    linkedin_url TEXT,
    crunchbase_url TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS founders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    startup_id INTEGER REFERENCES startups(id),
    name TEXT NOT NULL,
    title TEXT,
    email TEXT,
    linkedin_url TEXT,
    education TEXT,
    previous_companies TEXT,
    skills TEXT,
    bio TEXT,
    email_verified INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS user_profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    education TEXT,
    companies TEXT,
    skills TEXT,
    interests TEXT,
    raw_text TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS outreach (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_profile_id INTEGER REFERENCES user_profiles(id),
    founder_id INTEGER REFERENCES founders(id),
    startup_id INTEGER REFERENCES startups(id),
    subject TEXT,
    body TEXT,
    status TEXT DEFAULT 'draft',
    sent_at TEXT,
    reply_received INTEGER DEFAULT 0,
    notes TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

const startups = [
  // Fintech
  {
    name: 'Razorpay',
    domain: 'fintech',
    stage: 'Series F',
    sector: 'Payments',
    city: 'Bangalore',
    founded_year: 2014,
    description: 'Full-stack financial services platform for businesses — payments, banking, and payroll.',
    website: 'https://razorpay.com',
    linkedin_url: 'https://linkedin.com/company/razorpay',
    crunchbase_url: 'https://crunchbase.com/organization/razorpay',
    founders: [
      {
        name: 'Harshil Mathur',
        title: 'CEO & Co-Founder',
        email: 'harshil@razorpay.com',
        linkedin_url: 'https://linkedin.com/in/harshilmathur',
        education: 'IIT Roorkee, Computer Science',
        previous_companies: 'Schlumberger',
        skills: 'product, payments, fintech, engineering, leadership',
        bio: 'Built Razorpay from a Y Combinator-backed payments API to a full-stack fintech platform serving 8 million businesses. Passionate about financial inclusion and developer-first products.',
        email_verified: 1,
      },
      {
        name: 'Shashank Kumar',
        title: 'CTO & Co-Founder',
        email: 'shashank@razorpay.com',
        linkedin_url: 'https://linkedin.com/in/shashankk',
        education: 'IIT Roorkee, Computer Science',
        previous_companies: 'Microsoft',
        skills: 'engineering, distributed systems, payments, backend, python',
        bio: 'CTO building the technical infrastructure for Razorpay. Focused on reliability, scale, and developer experience.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'CRED',
    domain: 'fintech',
    stage: 'Series F',
    sector: 'Consumer Finance',
    city: 'Bangalore',
    founded_year: 2018,
    description: 'Members club that rewards credit card users and offers financial products.',
    website: 'https://cred.club',
    linkedin_url: 'https://linkedin.com/company/cred-club',
    crunchbase_url: 'https://crunchbase.com/organization/cred-7',
    founders: [
      {
        name: 'Kunal Shah',
        title: 'Founder & CEO',
        email: 'kunal@cred.club',
        linkedin_url: 'https://linkedin.com/in/kunalshah1',
        education: 'Wilson College Mumbai, Philosophy',
        previous_companies: 'FreeCharge, PaisaBack',
        skills: 'product, consumer, fintech, strategy, branding',
        bio: 'Serial entrepreneur and investor. Founded FreeCharge (acquired by Snapdeal for $400M) and CRED. Known for frameworks like Delta 4 Theory on consumer behaviour.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'Zepto',
    domain: 'q-commerce',
    stage: 'Series F',
    sector: 'Quick Commerce',
    city: 'Mumbai',
    founded_year: 2021,
    description: '10-minute grocery delivery powered by a network of dark stores across Indian cities.',
    website: 'https://zeptonow.com',
    linkedin_url: 'https://linkedin.com/company/zepto-now',
    crunchbase_url: 'https://crunchbase.com/organization/zepto-24e3',
    founders: [
      {
        name: 'Aadit Palicha',
        title: 'CEO & Co-Founder',
        email: 'aadit@zeptonow.com',
        linkedin_url: 'https://linkedin.com/in/aaditpalicha',
        education: 'Stanford University (dropped out)',
        previous_companies: '',
        skills: 'operations, logistics, q-commerce, product, fundraising',
        bio: 'Started Zepto at 19. Built India\'s fastest-growing quick-commerce company from zero to unicorn in under two years. Focused on supply chain density and customer delight.',
        email_verified: 0,
      },
      {
        name: 'Kaivalya Vohra',
        title: 'CTO & Co-Founder',
        email: 'kaivalya@zeptonow.com',
        linkedin_url: 'https://linkedin.com/in/kaivalyavohra',
        education: 'Stanford University (dropped out)',
        previous_companies: '',
        skills: 'engineering, mobile, backend, logistics tech, python',
        bio: 'Co-founded Zepto with Aadit. Leads engineering and technology. Building the dark-store operating system for instant commerce.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Slice',
    domain: 'fintech',
    stage: 'Series C',
    sector: 'Neo Banking',
    city: 'Bangalore',
    founded_year: 2016,
    description: 'Neo bank targeting millennials and Gen Z with a credit card alternative and spending app.',
    website: 'https://sliceit.com',
    linkedin_url: 'https://linkedin.com/company/slice-fintech',
    crunchbase_url: 'https://crunchbase.com/organization/sliceit',
    founders: [
      {
        name: 'Rajan Bajaj',
        title: 'Founder & CEO',
        email: 'rajan@sliceit.com',
        linkedin_url: 'https://linkedin.com/in/rajanbajaj',
        education: 'IIT Kharagpur',
        previous_companies: 'Flipkart',
        skills: 'fintech, product, neo banking, consumer, lending',
        bio: 'Built Slice to solve credit access for India\'s young population. Previously at Flipkart. IIT Kharagpur alumnus.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Khatabook',
    domain: 'fintech',
    stage: 'Series C',
    sector: 'SME Finance',
    city: 'Bangalore',
    founded_year: 2018,
    description: 'Digital ledger app for small businesses to track credit and payments, replacing pen-and-paper khata.',
    website: 'https://khatabook.com',
    linkedin_url: 'https://linkedin.com/company/khatabook',
    crunchbase_url: 'https://crunchbase.com/organization/khatabook',
    founders: [
      {
        name: 'Ravish Naresh',
        title: 'Co-Founder & CEO',
        email: 'ravish@khatabook.com',
        linkedin_url: 'https://linkedin.com/in/ravishnaresh',
        education: 'IIT Bombay',
        previous_companies: 'Housing.com',
        skills: 'product, sme, fintech, mobile, bharat',
        bio: 'Co-founded Khatabook to digitise bookkeeping for 60M+ small businesses in India. IIT Bombay. Former Housing.com.',
        email_verified: 0,
      },
    ],
  },
  // SaaS / B2B
  {
    name: 'Chargebee',
    domain: 'saas',
    stage: 'Series H',
    sector: 'Revenue Management SaaS',
    city: 'Chennai',
    founded_year: 2011,
    description: 'Subscription and revenue management platform used by 4,500+ SaaS businesses globally.',
    website: 'https://chargebee.com',
    linkedin_url: 'https://linkedin.com/company/chargebee',
    crunchbase_url: 'https://crunchbase.com/organization/chargebee',
    founders: [
      {
        name: 'Krish Subramanian',
        title: 'Co-Founder & CEO',
        email: 'krish@chargebee.com',
        linkedin_url: 'https://linkedin.com/in/krishs',
        education: 'Government College of Technology Coimbatore',
        previous_companies: 'Zoho',
        skills: 'saas, product, revenue management, b2b, subscriptions',
        bio: 'Co-founded Chargebee to handle the complexity of subscription billing. Former Zoho engineer. Bootstrap-first mindset before raising institutional capital.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'Leadsquared',
    domain: 'saas',
    stage: 'Series C',
    sector: 'CRM SaaS',
    city: 'Bangalore',
    founded_year: 2011,
    description: 'Sales CRM and marketing automation platform for high-velocity sales teams.',
    website: 'https://leadsquared.com',
    linkedin_url: 'https://linkedin.com/company/leadsquared',
    crunchbase_url: 'https://crunchbase.com/organization/leadsquared',
    founders: [
      {
        name: 'Nilesh Patel',
        title: 'Co-Founder & CEO',
        email: 'nilesh@leadsquared.com',
        linkedin_url: 'https://linkedin.com/in/nilesh-patel-leadsquared',
        education: 'NIT Surat',
        previous_companies: 'SAP, MicroStrategy',
        skills: 'saas, crm, sales, b2b, enterprise',
        bio: 'Built LeadSquared from Bangalore to serve sales-heavy industries like edtech, finance, and healthcare. Former SAP and MicroStrategy.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Zoho',
    domain: 'saas',
    stage: 'Bootstrapped / Profitable',
    sector: 'Business SaaS Suite',
    city: 'Chennai',
    founded_year: 1996,
    description: 'Bootstrapped SaaS giant with 50+ products covering CRM, finance, HR, and collaboration.',
    website: 'https://zoho.com',
    linkedin_url: 'https://linkedin.com/company/zoho',
    crunchbase_url: 'https://crunchbase.com/organization/zoho',
    founders: [
      {
        name: 'Sridhar Vembu',
        title: 'Founder & CEO',
        email: 'sridhar@zoho.com',
        linkedin_url: 'https://linkedin.com/in/sridharvembu',
        education: 'IIT Madras, Princeton University',
        previous_companies: 'Qualcomm',
        skills: 'saas, product strategy, engineering, rural development, bootstrapping',
        bio: 'Built Zoho into a $1B+ revenue bootstrapped SaaS empire without taking VC money. Known for rural hiring and frugal innovation.',
        email_verified: 1,
      },
    ],
  },
  // Healthtech
  {
    name: 'Pristyn Care',
    domain: 'healthtech',
    stage: 'Series E',
    sector: 'Health Services',
    city: 'Gurugram',
    founded_year: 2018,
    description: 'Tech-enabled surgical care platform connecting patients to specialists for planned procedures.',
    website: 'https://pristyncare.com',
    linkedin_url: 'https://linkedin.com/company/pristyn-care',
    crunchbase_url: 'https://crunchbase.com/organization/pristyn-care',
    founders: [
      {
        name: 'Harsimarbir Singh',
        title: 'Co-Founder & CEO',
        email: 'harsimar@pristyncare.com',
        linkedin_url: 'https://linkedin.com/in/harsimarbir',
        education: 'IIM Ahmedabad',
        previous_companies: 'McKinsey, Urban Company',
        skills: 'healthtech, operations, b2c, strategy, healthcare',
        bio: 'Co-founded Pristyn Care to make planned surgeries accessible and affordable. IIM Ahmedabad, ex-McKinsey.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'HealthifyMe',
    domain: 'healthtech',
    stage: 'Series C',
    sector: 'Digital Health',
    city: 'Bangalore',
    founded_year: 2012,
    description: 'AI-powered nutrition and fitness coaching app with 30M+ users across India and Southeast Asia.',
    website: 'https://healthifyme.com',
    linkedin_url: 'https://linkedin.com/company/healthifyme',
    crunchbase_url: 'https://crunchbase.com/organization/healthifyme',
    founders: [
      {
        name: 'Tushar Vashisht',
        title: 'Co-Founder & CEO',
        email: 'tushar@healthifyme.com',
        linkedin_url: 'https://linkedin.com/in/tusharv',
        education: 'IIT Delhi, Duke University',
        previous_companies: 'Bill & Melinda Gates Foundation, Infosys',
        skills: 'healthtech, ai, consumer, nutrition, mobile',
        bio: 'Built HealthifyMe to tackle India\'s nutrition and obesity problem with AI coaching. IIT Delhi, Duke. Former Gates Foundation.',
        email_verified: 0,
      },
    ],
  },
  // Edtech
  {
    name: 'Physics Wallah',
    domain: 'edtech',
    stage: 'Series B',
    sector: 'EdTech',
    city: 'Noida',
    founded_year: 2020,
    description: 'Affordable test-prep platform for JEE and NEET, known for making quality education accessible.',
    website: 'https://pw.live',
    linkedin_url: 'https://linkedin.com/company/physics-wallah',
    crunchbase_url: 'https://crunchbase.com/organization/physicswallah',
    founders: [
      {
        name: 'Alakh Pandey',
        title: 'Founder & CEO',
        email: 'alakh@pw.live',
        linkedin_url: 'https://linkedin.com/in/alakhpandey',
        education: 'Harcourt Butler Technical University',
        previous_companies: '',
        skills: 'edtech, content, teaching, consumer, india',
        bio: 'Started teaching on YouTube before building Physics Wallah into a $1.1B unicorn. Mission: quality education at the lowest cost possible.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Scaler',
    domain: 'edtech',
    stage: 'Series C',
    sector: 'Tech Education',
    city: 'Bangalore',
    founded_year: 2019,
    description: 'Upskilling platform for software engineers, with cohort-based courses and job guarantees.',
    website: 'https://scaler.com',
    linkedin_url: 'https://linkedin.com/company/scaler-academy',
    crunchbase_url: 'https://crunchbase.com/organization/scaler-academy',
    founders: [
      {
        name: 'Abhimanyu Saxena',
        title: 'Co-Founder',
        email: 'abhimanyu@scaler.com',
        linkedin_url: 'https://linkedin.com/in/abhimanyusaxena',
        education: 'IIT Delhi',
        previous_companies: 'FarEye, Fab.com',
        skills: 'edtech, engineering, product, curriculum, upskilling',
        bio: 'Co-founded Scaler to solve the gap between CS degrees and industry-ready engineers. IIT Delhi. Previously built products at Fab.com.',
        email_verified: 0,
      },
      {
        name: 'Anshuman Singh',
        title: 'Co-Founder',
        email: 'anshuman@scaler.com',
        linkedin_url: 'https://linkedin.com/in/anshumansingh',
        education: 'IIT Bombay',
        previous_companies: 'Facebook, Directi',
        skills: 'engineering, algorithms, product, edtech, software',
        bio: 'Co-founded Scaler. Former Facebook engineer and IIT Bombay. Passionate about engineering education and hiring quality.',
        email_verified: 0,
      },
    ],
  },
  // Deep Tech / AI
  {
    name: 'Sarvam AI',
    domain: 'ai',
    stage: 'Series A',
    sector: 'Generative AI',
    city: 'Bangalore',
    founded_year: 2023,
    description: 'Indian-focused generative AI company building LLMs trained on Indic languages.',
    website: 'https://sarvam.ai',
    linkedin_url: 'https://linkedin.com/company/sarvam-ai',
    crunchbase_url: 'https://crunchbase.com/organization/sarvam-ai',
    founders: [
      {
        name: 'Vivek Raghavan',
        title: 'Co-Founder & CEO',
        email: 'vivek@sarvam.ai',
        linkedin_url: 'https://linkedin.com/in/vivekraghavan',
        education: 'IIT Madras',
        previous_companies: 'EkStep Foundation, UIDAI',
        skills: 'ai, nlp, indic languages, llm, speech, deep learning',
        bio: 'Co-founder of Sarvam AI. Previously led AI at EkStep and helped design India Stack. Mission: build AI for a billion Indians in their native languages.',
        email_verified: 0,
      },
      {
        name: 'Pratyush Kumar',
        title: 'Co-Founder & CTO',
        email: 'pratyush@sarvam.ai',
        linkedin_url: 'https://linkedin.com/in/pratyushkumar',
        education: 'IIT Madras, CMU',
        previous_companies: 'Microsoft Research',
        skills: 'ai, nlp, llm, pytorch, deep learning, indic languages',
        bio: 'AI researcher turned founder. Built multilingual NLP systems at Microsoft Research. Co-founding Sarvam to bring LLM capabilities to India.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Krutrim',
    domain: 'ai',
    stage: 'Seed',
    sector: 'AI Infrastructure',
    city: 'Bangalore',
    founded_year: 2023,
    description: 'India\'s first AI unicorn, building Indic LLMs, AI chips, and cloud infrastructure.',
    website: 'https://krutrim.com',
    linkedin_url: 'https://linkedin.com/company/krutrim',
    crunchbase_url: '',
    founders: [
      {
        name: 'Bhavish Aggarwal',
        title: 'Founder & CEO',
        email: 'bhavish@krutrim.com',
        linkedin_url: 'https://linkedin.com/in/bhavishaggarwal',
        education: 'IIT Bombay',
        previous_companies: 'Ola, Microsoft Research',
        skills: 'ai, infrastructure, chips, llm, strategy, india',
        bio: 'Founder of Ola Cabs (India\'s ride-sharing giant). Founded Krutrim to build India\'s sovereign AI stack — from chips to models to cloud.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Observe.AI',
    domain: 'ai',
    stage: 'Series C',
    sector: 'Conversational AI',
    city: 'Bangalore',
    founded_year: 2017,
    description: 'AI platform for contact centres — real-time agent coaching, QA, and conversation intelligence.',
    website: 'https://observe.ai',
    linkedin_url: 'https://linkedin.com/company/observeai',
    crunchbase_url: 'https://crunchbase.com/organization/observe-ai',
    founders: [
      {
        name: 'Swapnil Jain',
        title: 'Co-Founder & CEO',
        email: 'swapnil@observe.ai',
        linkedin_url: 'https://linkedin.com/in/swapniljain',
        education: 'IIT Bombay',
        previous_companies: 'Meritnation, Housing.com',
        skills: 'ai, nlp, enterprise saas, conversational ai, contact centre',
        bio: 'Co-founded Observe.AI to bring speech AI to enterprise contact centres. IIT Bombay. YC W18.',
        email_verified: 0,
      },
    ],
  },
  // Consumer / D2C
  {
    name: 'Mamaearth',
    domain: 'd2c',
    stage: 'Public (Listed)',
    sector: 'Consumer Goods',
    city: 'Gurugram',
    founded_year: 2016,
    description: 'D2C personal care brand built on natural, toxin-free ingredients. India\'s first profitable unicorn.',
    website: 'https://mamaearth.in',
    linkedin_url: 'https://linkedin.com/company/mamaearth',
    crunchbase_url: 'https://crunchbase.com/organization/mamaearth',
    founders: [
      {
        name: 'Varun Alagh',
        title: 'Co-Founder & CEO',
        email: 'varun@mamaearth.in',
        linkedin_url: 'https://linkedin.com/in/varunalagh',
        education: 'IIM Ahmedabad, IIT Delhi',
        previous_companies: 'Hindustan Unilever, Diageo',
        skills: 'brand, d2c, consumer, marketing, fmcg',
        bio: 'Built Mamaearth from a baby care startup to India\'s leading D2C personal care brand. Former HUL and Diageo. IIM-A, IIT-D.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'boAt Lifestyle',
    domain: 'd2c',
    stage: 'Pre-IPO',
    sector: 'Consumer Electronics',
    city: 'Delhi',
    founded_year: 2016,
    description: 'India\'s #1 earwear brand, selling audio products and smart watches with a lifestyle-first approach.',
    website: 'https://boat-lifestyle.com',
    linkedin_url: 'https://linkedin.com/company/boat-lifestyle',
    crunchbase_url: 'https://crunchbase.com/organization/boat-lifestyle',
    founders: [
      {
        name: 'Aman Gupta',
        title: 'Co-Founder & CMO',
        email: 'aman@boat-lifestyle.com',
        linkedin_url: 'https://linkedin.com/in/amangupta',
        education: 'ISB Hyderabad, Delhi University',
        previous_companies: 'JBL, Citibank, KPMG',
        skills: 'brand, marketing, d2c, consumer electronics, sales',
        bio: 'Co-founded boAt to make cool audio gear affordable for young Indians. Known from Shark Tank India. Former JBL and Citibank.',
        email_verified: 0,
      },
    ],
  },
  // Logistics / Supply Chain
  {
    name: 'Delhivery',
    domain: 'logistics',
    stage: 'Public (Listed)',
    sector: 'Logistics',
    city: 'Gurugram',
    founded_year: 2011,
    description: 'India\'s largest fully integrated logistics platform serving e-commerce and enterprise clients.',
    website: 'https://delhivery.com',
    linkedin_url: 'https://linkedin.com/company/delhivery',
    crunchbase_url: 'https://crunchbase.com/organization/delhivery',
    founders: [
      {
        name: 'Sahil Barua',
        title: 'Co-Founder & CEO',
        email: 'sahil@delhivery.com',
        linkedin_url: 'https://linkedin.com/in/sahilbarua',
        education: 'IIM Bangalore',
        previous_companies: 'Bain & Company',
        skills: 'logistics, operations, supply chain, b2b, e-commerce',
        bio: 'Co-founded Delhivery to build India\'s logistics backbone. Former Bain consultant. IIM Bangalore. Took the company public in 2022.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'Porter',
    domain: 'logistics',
    stage: 'Series D',
    sector: 'Last Mile Logistics',
    city: 'Bangalore',
    founded_year: 2014,
    description: 'On-demand intracity logistics marketplace for businesses and individuals — the Uber for trucks.',
    website: 'https://porter.in',
    linkedin_url: 'https://linkedin.com/company/porter',
    crunchbase_url: 'https://crunchbase.com/organization/porter',
    founders: [
      {
        name: 'Pranav Goel',
        title: 'Co-Founder & CEO',
        email: 'pranav@porter.in',
        linkedin_url: 'https://linkedin.com/in/pranavgoel',
        education: 'IIT Bombay',
        previous_companies: 'Goldman Sachs',
        skills: 'logistics, marketplace, operations, product, india',
        bio: 'Co-founded Porter to organise the fragmented intracity logistics market. IIT Bombay. Former Goldman Sachs.',
        email_verified: 0,
      },
    ],
  },
  // Climate / Cleantech
  {
    name: 'Ather Energy',
    domain: 'cleantech',
    stage: 'Pre-IPO',
    sector: 'Electric Vehicles',
    city: 'Bangalore',
    founded_year: 2013,
    description: 'Electric scooter manufacturer building premium EVs and charging infrastructure across India.',
    website: 'https://atherenergy.com',
    linkedin_url: 'https://linkedin.com/company/ather-energy',
    crunchbase_url: 'https://crunchbase.com/organization/ather-energy',
    founders: [
      {
        name: 'Tarun Mehta',
        title: 'Co-Founder & CEO',
        email: 'tarun@atherenergy.com',
        linkedin_url: 'https://linkedin.com/in/tarunsmehta',
        education: 'IIT Madras',
        previous_companies: '',
        skills: 'ev, hardware, product, cleantech, manufacturing',
        bio: 'Co-founded Ather Energy as an IIT Madras student to build India\'s first smart electric scooter. Focused on the full EV experience.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Oorjan',
    domain: 'cleantech',
    stage: 'Seed',
    sector: 'Solar Energy',
    city: 'Mumbai',
    founded_year: 2019,
    description: 'Solar marketplace connecting rooftop solar installers with homeowners and businesses.',
    website: 'https://oorjan.com',
    linkedin_url: 'https://linkedin.com/company/oorjan',
    crunchbase_url: '',
    founders: [
      {
        name: 'Manas Hemant',
        title: 'Co-Founder & CEO',
        email: 'manas@oorjan.com',
        linkedin_url: 'https://linkedin.com/in/manashemant',
        education: 'IIT Bombay',
        previous_companies: 'SunEdison, Wipro',
        skills: 'solar, cleantech, marketplace, energy, b2b',
        bio: 'Building Oorjan to accelerate rooftop solar adoption in India. IIT Bombay. Former SunEdison and Wipro.',
        email_verified: 0,
      },
    ],
  },
  // Agritech
  {
    name: 'DeHaat',
    domain: 'agritech',
    stage: 'Series E',
    sector: 'Agritech',
    city: 'Patna',
    founded_year: 2012,
    description: 'End-to-end agri services platform — input supply, advisory, credit, and market linkage for farmers.',
    website: 'https://agrevolution.in',
    linkedin_url: 'https://linkedin.com/company/dehaat',
    crunchbase_url: 'https://crunchbase.com/organization/dehaat',
    founders: [
      {
        name: 'Shashank Kumar',
        title: 'Co-Founder & CEO',
        email: 'shashank@agrevolution.in',
        linkedin_url: 'https://linkedin.com/in/shashank-kumar-dehaat',
        education: 'IIT Delhi',
        previous_companies: 'mKRISHI (TCS)',
        skills: 'agritech, rural, supply chain, india, operations',
        bio: 'Co-founded DeHaat to bring end-to-end agri services to small farmers. IIT Delhi. Formerly built agri tech at TCS.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Ninjacart',
    domain: 'agritech',
    stage: 'Series D',
    sector: 'Agri Supply Chain',
    city: 'Bangalore',
    founded_year: 2015,
    description: 'Fresh produce supply chain platform connecting farmers directly to retailers and restaurants.',
    website: 'https://ninjacart.com',
    linkedin_url: 'https://linkedin.com/company/ninjacart',
    crunchbase_url: 'https://crunchbase.com/organization/ninjacart',
    founders: [
      {
        name: 'Thirukumaran Nagarajan',
        title: 'Co-Founder & CEO',
        email: 'thiru@ninjacart.com',
        linkedin_url: 'https://linkedin.com/in/thirukumarann',
        education: 'PSG College of Technology',
        previous_companies: 'Cognizant',
        skills: 'supply chain, agritech, logistics, operations, india',
        bio: 'Co-founded Ninjacart to fix India\'s broken fresh produce supply chain. Built from Bangalore to serve 70K+ retailers.',
        email_verified: 0,
      },
    ],
  },
  // HR Tech
  {
    name: 'Darwinbox',
    domain: 'hrtech',
    stage: 'Series D',
    sector: 'HR SaaS',
    city: 'Hyderabad',
    founded_year: 2015,
    description: 'Cloud-based HRMS platform for enterprises in Asia, covering hiring to retirement.',
    website: 'https://darwinbox.com',
    linkedin_url: 'https://linkedin.com/company/darwinbox',
    crunchbase_url: 'https://crunchbase.com/organization/darwinbox',
    founders: [
      {
        name: 'Rohit Chennamaneni',
        title: 'Co-Founder & CEO',
        email: 'rohit@darwinbox.com',
        linkedin_url: 'https://linkedin.com/in/rohitchennamaneni',
        education: 'ISB Hyderabad, BITS Pilani',
        previous_companies: 'McKinsey, Google',
        skills: 'hrtech, saas, enterprise, product, b2b',
        bio: 'Co-founded Darwinbox to modernise HR for large Asian enterprises. ISB, BITS Pilani. Ex-McKinsey and Google.',
        email_verified: 0,
      },
    ],
  },
  // Web3 / Crypto
  {
    name: 'CoinDCX',
    domain: 'web3',
    stage: 'Series D',
    sector: 'Crypto Exchange',
    city: 'Mumbai',
    founded_year: 2018,
    description: 'India\'s largest crypto exchange and digital assets platform with 15M+ users.',
    website: 'https://coindcx.com',
    linkedin_url: 'https://linkedin.com/company/coindcx',
    crunchbase_url: 'https://crunchbase.com/organization/coindcx',
    founders: [
      {
        name: 'Sumit Gupta',
        title: 'Co-Founder & CEO',
        email: 'sumit@coindcx.com',
        linkedin_url: 'https://linkedin.com/in/sumitguptacoindcx',
        education: 'IIT Bombay',
        previous_companies: 'Directi',
        skills: 'crypto, web3, blockchain, fintech, product',
        bio: 'Co-founded CoinDCX to make crypto accessible to every Indian. IIT Bombay. Former Directi.',
        email_verified: 0,
      },
    ],
  },
  // Gaming
  {
    name: 'Nazara Technologies',
    domain: 'gaming',
    stage: 'Public (Listed)',
    sector: 'Gaming',
    city: 'Mumbai',
    founded_year: 2000,
    description: 'India\'s leading diversified gaming and sports media platform, with presence across Africa and Southeast Asia.',
    website: 'https://nazara.com',
    linkedin_url: 'https://linkedin.com/company/nazara-technologies',
    crunchbase_url: 'https://crunchbase.com/organization/nazara-technologies',
    founders: [
      {
        name: 'Nitish Mittersain',
        title: 'Founder & CEO',
        email: 'nitish@nazara.com',
        linkedin_url: 'https://linkedin.com/in/nitishmittersain',
        education: 'HR College of Commerce',
        previous_companies: '',
        skills: 'gaming, media, strategy, india, emerging markets',
        bio: 'Founded Nazara at age 22 to build India\'s gaming future. Took it public on BSE. Pioneer of mobile gaming in India.',
        email_verified: 0,
      },
    ],
  },
  // Infrastructure / DevOps
  {
    name: 'Hasura',
    domain: 'saas',
    stage: 'Series C',
    sector: 'Developer Infrastructure',
    city: 'Bangalore',
    founded_year: 2017,
    description: 'Open-source GraphQL and data API engine that instantly connects any database or microservice.',
    website: 'https://hasura.io',
    linkedin_url: 'https://linkedin.com/company/hasura',
    crunchbase_url: 'https://crunchbase.com/organization/hasura',
    founders: [
      {
        name: 'Tanmai Gopal',
        title: 'Co-Founder & CEO',
        email: 'tanmai@hasura.io',
        linkedin_url: 'https://linkedin.com/in/tanmaigopal',
        education: 'IIT Madras',
        previous_companies: '',
        skills: 'developer tools, graphql, open source, saas, infrastructure',
        bio: 'Co-founded Hasura to remove backend complexity for developers. IIT Madras. YC S18. Building the data API layer for the cloud-native era.',
        email_verified: 1,
      },
    ],
  },
  {
    name: 'Wingify',
    domain: 'saas',
    stage: 'Bootstrapped / Profitable',
    sector: 'CRO SaaS',
    city: 'Delhi',
    founded_year: 2009,
    description: 'Visual Website Optimizer (VWO) — A/B testing and conversion optimisation platform used globally.',
    website: 'https://wingify.com',
    linkedin_url: 'https://linkedin.com/company/wingify',
    crunchbase_url: 'https://crunchbase.com/organization/wingify',
    founders: [
      {
        name: 'Paras Chopra',
        title: 'Founder & CEO',
        email: 'paras@wingify.com',
        linkedin_url: 'https://linkedin.com/in/paraschopra',
        education: 'Delhi Technological University',
        previous_companies: '',
        skills: 'saas, product, a/b testing, bootstrapping, engineering',
        bio: 'Built VWO into a profitable global SaaS from Delhi without taking VC funding. Writes thoughtfully about rationality and decision-making.',
        email_verified: 1,
      },
    ],
  },
  // Insurance / InsurTech
  {
    name: 'Acko',
    domain: 'insurtech',
    stage: 'Series F',
    sector: 'InsurTech',
    city: 'Mumbai',
    founded_year: 2016,
    description: 'Digital-native insurance company offering motor, health and travel insurance with zero paperwork.',
    website: 'https://acko.com',
    linkedin_url: 'https://linkedin.com/company/acko',
    crunchbase_url: 'https://crunchbase.com/organization/acko',
    founders: [
      {
        name: 'Varun Dua',
        title: 'Founder & CEO',
        email: 'varun@acko.com',
        linkedin_url: 'https://linkedin.com/in/varundua',
        education: 'Narsee Monjee Institute',
        previous_companies: 'FreeCharge, Coverfox',
        skills: 'insurtech, fintech, product, consumer, insurance',
        bio: 'Founded Acko to rebuild insurance from scratch as a tech company. Former FreeCharge and Coverfox. India\'s first fully digital insurer.',
        email_verified: 0,
      },
    ],
  },
  // Real Estate Tech
  {
    name: 'NoBroker',
    domain: 'proptech',
    stage: 'Series E',
    sector: 'PropTech',
    city: 'Bangalore',
    founded_year: 2014,
    description: 'Real estate marketplace that removes brokers, connecting landlords and tenants directly.',
    website: 'https://nobroker.in',
    linkedin_url: 'https://linkedin.com/company/nobroker',
    crunchbase_url: 'https://crunchbase.com/organization/nobroker',
    founders: [
      {
        name: 'Amit Kumar Agarwal',
        title: 'Co-Founder & CEO',
        email: 'amit@nobroker.in',
        linkedin_url: 'https://linkedin.com/in/amitagarwal-nb',
        education: 'IIT Kanpur, IIM Ahmedabad',
        previous_companies: 'SAP, Stayzilla',
        skills: 'proptech, marketplace, product, real estate, india',
        bio: 'Co-founded NoBroker to eliminate brokerage fees from Indian real estate. IIT Kanpur, IIM-A. India\'s first proptech unicorn.',
        email_verified: 0,
      },
    ],
  },
  // SaaS for India
  {
    name: 'Plum Benefits',
    domain: 'hrtech',
    stage: 'Series C',
    sector: 'Group Health Insurance SaaS',
    city: 'Bangalore',
    founded_year: 2019,
    description: 'Group health insurance platform for startups and SMEs — simple, digital, affordable.',
    website: 'https://plumhq.com',
    linkedin_url: 'https://linkedin.com/company/plum-benefits',
    crunchbase_url: 'https://crunchbase.com/organization/plum-benefits',
    founders: [
      {
        name: 'Saurabh Arora',
        title: 'Co-Founder & CEO',
        email: 'saurabh@plumhq.com',
        linkedin_url: 'https://linkedin.com/in/saurabharora-plum',
        education: 'IIM Ahmedabad',
        previous_companies: 'Goldman Sachs, McKinsey',
        skills: 'insurtech, saas, b2b, product, health insurance',
        bio: 'Co-founded Plum to give every startup employee access to quality health insurance. IIM-A. Former Goldman and McKinsey.',
        email_verified: 0,
      },
    ],
  },
  {
    name: 'Perfios',
    domain: 'fintech',
    stage: 'Series D',
    sector: 'Financial Data SaaS',
    city: 'Bangalore',
    founded_year: 2008,
    description: 'Real-time financial data analytics and credit decisioning platform for banks and NBFCs.',
    website: 'https://perfios.com',
    linkedin_url: 'https://linkedin.com/company/perfios',
    crunchbase_url: 'https://crunchbase.com/organization/perfios',
    founders: [
      {
        name: 'V R Govindarajan',
        title: 'Co-Founder & CEO',
        email: 'govind@perfios.com',
        linkedin_url: 'https://linkedin.com/in/vrgovindarajan',
        education: 'NIT Trichy',
        previous_companies: 'Infosys',
        skills: 'fintech, data, banking, saas, credit',
        bio: 'Co-founded Perfios to bring real-time financial analytics to Indian lenders. NIT Trichy. Former Infosys. Bootstrapped to $1B valuation.',
        email_verified: 0,
      },
    ],
  },
];

// Insert data
const insertStartup = db.prepare(`
  INSERT OR IGNORE INTO startups (name, domain, stage, sector, city, founded_year, description, website, linkedin_url, crunchbase_url)
  VALUES (@name, @domain, @stage, @sector, @city, @founded_year, @description, @website, @linkedin_url, @crunchbase_url)
`);

// Clear existing founders and startups to avoid duplicates on re-seed
db.prepare('DELETE FROM outreach').run();
db.prepare('DELETE FROM founders').run();
db.prepare('DELETE FROM startups').run();
db.prepare("DELETE FROM sqlite_sequence WHERE name IN ('founders','startups')").run();

const insertFounder = db.prepare(`
  INSERT INTO founders (startup_id, name, title, email, linkedin_url, education, previous_companies, skills, bio, email_verified)
  VALUES (@startup_id, @name, @title, @email, @linkedin_url, @education, @previous_companies, @skills, @bio, @email_verified)
`);

let startupCount = 0;
let founderCount = 0;

const insertAll = db.transaction(() => {
  for (const s of startups) {
    const { founders: founds, ...startupData } = s;
    const result = insertStartup.run(startupData);
    const startupId = result.lastInsertRowid;
    startupCount++;

    for (const f of founds) {
      insertFounder.run({ ...f, startup_id: startupId });
      founderCount++;
    }
  }
});

insertAll();

console.log(`✓ Seeded ${startupCount} startups and ${founderCount} founders`);
db.close();
