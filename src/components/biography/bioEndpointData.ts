import { STARTER_ASSETS } from '../../data/starterData';

export interface BioHobbyItem {
  index: string;
  title: string;
  discipline: string;
  description: string;
  highlights: string[];
}

export interface BioBlogPost {
  id: string;
  index: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  paragraphs: string[];
  takeaways: string[];
}

export interface BioCareerClientCard {
  id: string;
  company: string;
  sector: string;
  roleTitle: string;
  period: string;
  status: 'Active' | 'Completed';
  location: string;
  bullets: string[];
}

export interface BioInternshipDetail {
  id: string;
  role: string;
  company: string;
  parentGroup: string;
  period: string;
  location: string;
  focus: string;
  highlights: string[];
  tools: string[];
}

export interface BioTrainingItem {
  id: string;
  title: string;
  issuer: string;
  format: 'Online' | 'Offline';
  status: 'Completed' | 'In Progress';
  focus: string;
}

export interface BioPartnerClientItem {
  id: string;
  name: string;
  relationship: 'Active' | 'Previous';
  engagementType: string;
  location: string;
  summary: string;
  services: string[];
}

export interface BioEmployerBrandItem {
  id: string;
  name: string;
  parent?: string;
  relationship: 'Current' | 'Previous';
  role: string;
  period: string;
  sector: string;
  summary: string;
}

export interface BioGalleryItem {
  id: string;
  index: string;
  mediaType: 'image' | 'video';
  title: string;
  category: string;
  clientOrBrand: string;
  aspect: string;
  thumbnailUrl: string;
  duration?: string;
  summary: string;
  deliverables: string[];
}

export const BIO_HOBBIES: readonly BioHobbyItem[] = [
  {
    index: '01',
    title: 'Brand Systems & Visual Architecture',
    discipline: 'Design & Aesthetics',
    description:
      'Studying editorial typography, color grading, and minimalist spatial interfaces to shape cohesive visual worlds for independent brands.',
    highlights: [
      'Palette curation & atmospheric visual direction',
      'Typography pairing & glassmorphic layout systems',
    ],
  },
  {
    index: '02',
    title: 'Video Editing & Motion Post-Production',
    discipline: 'Visual Storytelling',
    description:
      'Crafting clean short-form reels, educational lecture packages, and promotional motion edits with disciplined pacing and clarity.',
    highlights: [
      'Multi-platform cutdowns (YouTube, Reels, TikTok)',
      'Color balance, pacing & narrative structuring',
    ],
  },
  {
    index: '03',
    title: 'Market Intelligence & Business Analysis',
    discipline: 'Strategy & Research',
    description:
      'Deconstructing unit economics, competitor positioning, and growth models across emerging digital ventures and SME ecosystems.',
    highlights: [
      'Business model breakdowns & funnel teardowns',
      'Data storytelling & executive note-taking',
    ],
  },
  {
    index: '04',
    title: 'Long-Form Writing & Mentorship',
    discipline: 'Communication',
    description:
      'Writing structured analytical essays and mentoring students in Business Studies, Accounting, and academic English clarity.',
    highlights: [
      '5 years of IELTS & Business Studies instruction',
      'Bilingual narrative craft in English & Bangla',
    ],
  },
];

export const BIO_BLOGS: readonly BioBlogPost[] = [
  {
    id: 'accounting-rigor-digital-marketing',
    index: '01',
    category: 'Business Intelligence',
    date: '2026',
    readTime: '4 min read',
    title: 'Why Accounting Rigor Produces Stronger Digital Marketers',
    excerpt:
      'Treating ad spend like a balance sheet eliminates vanity metrics and forces every campaign toward verified commercial return.',
    paragraphs: [
      'Most digital marketing underperforms not because of weak creative, but because budgets are allocated without unit-economics discipline. An accounting foundation trains you to separate gross activity from net contribution.',
      'When managing constrained SME acquisition budgets—such as trade-license lead generation at BIZTRADE—every taka spent on Meta Ads has to map directly to lead quality, conversion speed, and cost per qualified conversation.',
      'By pairing financial clarity with rapid A/B testing, marketing stops behaving like an unpredictable expense line and becomes a repeatable capital-allocation engine.',
    ],
    takeaways: [
      'Audit acquisition funnels against contribution margin, not just CTR.',
      'Segment audiences tightly before scaling ad spend.',
      'Translate raw campaign exports into weekly executive actions.',
    ],
  },
  {
    id: 'repeatable-multi-platform-content-ops',
    index: '02',
    category: 'Content Operations',
    date: '2026',
    readTime: '5 min read',
    title: 'Building Repeatable Multi-Platform Content Systems Without Chaos',
    excerpt:
      'How standardized naming conventions, metadata architecture, and editorial QA turn four platforms into one calm publishing machine.',
    paragraphs: [
      'Publishing across YouTube, Facebook, LinkedIn, and TikTok simultaneously breaks down quickly when every video is handled ad hoc. Consistency is an operations problem before it is a creative problem.',
      'At ALOPOTH EdTech, standardizing asset taxonomy, filename conventions, caption templates, and post-publish QA checklists allowed educator lecture packages to ship reliably across both HSC and SSC streams.',
      'When creators and marketers share one clean operational spine, energy goes back into clarity, hook structure, and audience retention instead of chasing missing files.',
    ],
    takeaways: [
      'Lock a single naming and folder taxonomy across raw and final assets.',
      'Build platform-specific metadata checklists before upload.',
      'Pair long-form authority videos with structured short-form distribution.',
    ],
  },
  {
    id: 'consultative-sales-to-venture-architecture',
    index: '03',
    category: 'Commercial Strategy',
    date: '2025',
    readTime: '4 min read',
    title: 'From Consultative Sales Floors to Multi-Brand Venture Architecture',
    excerpt:
      'Listening to customer objections on the front line teaches more about positioning than any slide deck ever could.',
    paragraphs: [
      'Early consultative sales work—where exceeding targets by 40% depended on matching real buyer needs rather than pushing scripts—instilled one enduring rule: clarity earns trust faster than hype.',
      'That exact discipline carries directly into B2B business development and setting up independent brands under RHT Ventures Ltd. Every brand needs a clear promise, honest operational proof, and an unmistakable visual language.',
      'Whether closing an individual client or structuring a portfolio company, long-term retention always comes from fulfilling the exact problem the customer came to solve.',
    ],
    takeaways: [
      'Diagnose buyer intent before presenting any offer.',
      'Turn recurring client questions into positioning pillars.',
      'Design every operating brand for long-horizon trust.',
    ],
  },
];

export const BIO_BUSINESS_DEVELOPMENT_CLIENTS: readonly BioCareerClientCard[] = [
  {
    id: 'bd-globanta360',
    company: 'GLOBANTA360 (GLOBANTA)',
    sector: 'Digital Marketing Agency',
    roleTitle: 'Business Development Associate',
    period: 'May 2026 – Aug 2026',
    status: 'Completed',
    location: 'Gulshan, Dhaka',
    bullets: [
      'Identified, qualified, and pitched prospective corporate accounts on full-service agency capabilities.',
      'Structured tailored proposal decks aligning commercial deliverables with client growth targets.',
      'Cultivated outbound B2B lead pipelines and long-term agency partner relationships.',
    ],
  },
  {
    id: 'bd-biztrade',
    company: 'BIZTRADE — D Impact Ventures Ltd.',
    sector: 'SME Business & Trade Advisory',
    roleTitle: 'Business Intelligence & Growth Lead',
    period: 'Jul 2026 – Aug 2026',
    status: 'Completed',
    location: 'Banani, Dhaka',
    bullets: [
      'Engineered an SME acquisition pipeline for trade-license registration and renewal services.',
      'Mapped buyer personas and pricing friction points to raise qualified consultation volume.',
      'Connected campaign attribution data directly with commercial follow-up workflows.',
    ],
  },
  {
    id: 'bd-rht-ventures',
    company: 'RHT Ventures Ltd. & Operating Brands',
    sector: 'Multi-Brand Holding Ecosystem',
    roleTitle: 'Founder & Commercial Architect',
    period: 'Active Mandate',
    status: 'Active',
    location: 'Dhaka, Bangladesh',
    bullets: [
      'Directs partnership outreach, commercial positioning, and launch pipelines across portfolio ventures.',
      'Builds scalable client acquisition systems connecting digital channels with B2B conversions.',
      'Oversees multi-brand go-to-market planning from initial setup through operational rollout.',
    ],
  },
];

export const BIO_DIGITAL_MARKETING_CLIENTS: readonly BioCareerClientCard[] = [
  {
    id: 'dm-alopoth',
    company: 'ALOPOTH — EdTech',
    sector: 'Education Technology',
    roleTitle: 'Digital Marketing Specialist',
    period: 'Aug 2026 – Present',
    status: 'Active',
    location: 'Dhania, Jatrabari, Dhaka',
    bullets: [
      'Leads multi-platform digital growth across YouTube, Facebook, LinkedIn, and TikTok for HSC & SSC audiences.',
      'Architects metadata, SEO-ready publishing standards, and post-publish QA across lecture series.',
      'Aligns educator content releases with structured audience acquisition calendars.',
    ],
  },
  {
    id: 'dm-biztrade',
    company: 'BIZTRADE — D Impact Ventures Ltd.',
    sector: 'SME Advisory & Compliance',
    roleTitle: 'BI Analyst & Digital Marketing Executive',
    period: 'Jul 2026 – Aug 2026',
    status: 'Completed',
    location: 'Banani, Dhaka',
    bullets: [
      'Built a full-funnel Meta Ads lead-generation playbook engineered for tight monthly SME budgets.',
      'Designed audience segmentation and Bangla testimonial creative to lower cost per lead.',
      'Translated live campaign datasets into weekly bid, targeting, and creative reallocations.',
    ],
  },
  {
    id: 'dm-bizdata',
    company: 'BIZDATA INSIGHTS — D Impact Ventures Ltd.',
    sector: 'Infotech & Market Intelligence',
    roleTitle: 'Digital Marketing Intern',
    period: 'Sep 2025 – Dec 2025',
    status: 'Completed',
    location: 'Banani, Dhaka',
    bullets: [
      'Executed competitor research and quantitative dataset reviews to sharpen campaign positioning.',
      'Ran structured A/B creative and audience experiments to elevate engagement efficiency.',
      'Supported reporting dashboards summarizing campaign reach and conversion signals.',
    ],
  },
  {
    id: 'dm-armedangels',
    company: 'ARMEDANGELS Impact App',
    sector: 'Sustainable Lifestyle Campaign',
    roleTitle: 'Campaign Audit & Messaging Strategist',
    period: 'Project Engagement',
    status: 'Completed',
    location: 'Remote Advisory',
    bullets: [
      'Audited end-to-end campaign documentation to uncover positioning and copy inconsistencies.',
      'Restructured core messaging narratives for clearer audience resonance before rollout.',
      'Delivered an execution-ready campaign brief aligned to brand integrity standards.',
    ],
  },
];

export const BIO_SALES_REP_CLIENTS: readonly BioCareerClientCard[] = [
  {
    id: 'sr-zero-game-zone',
    company: 'Zero Game Zone',
    sector: 'Interactive Retail & Gaming',
    roleTitle: 'Sales Executive',
    period: '2021 – 2023',
    status: 'Completed',
    location: 'Khilgaon, Taltola, Dhaka',
    bullets: [
      'Exceeded customer sales targets by +40% through consultative, needs-based product recommendations.',
      'Built lasting customer loyalty that drove high repeat visitation and word-of-mouth referrals.',
      'Managed end-to-end walk-in conversion, upselling, and post-purchase client satisfaction.',
    ],
  },
  {
    id: 'sr-globanta360',
    company: 'GLOBANTA360 — Agency Accounts',
    sector: 'B2B Marketing & Creative Services',
    roleTitle: 'Client Acquisition & Sales Pitching',
    period: 'May 2026 – Aug 2026',
    status: 'Completed',
    location: 'Gulshan, Dhaka',
    bullets: [
      'Conducted discovery conversations with prospective business owners to diagnose growth gaps.',
      'Presented agency service retainers clearly to move prospects from initial call to proposal.',
      'Maintained structured CRM follow-up cadences to protect pipeline momentum.',
    ],
  },
  {
    id: 'sr-advisory-instruction',
    company: 'Independent IELTS & Business Training Practice',
    sector: 'Education & Coaching Services',
    roleTitle: 'Lead Instructor & Enrollment Advisor',
    period: '2020 – 2025',
    status: 'Completed',
    location: 'Dhaka, Bangladesh',
    bullets: [
      'Advised prospective students and guardians on structured IELTS & Business Studies tracks.',
      'Sustained five consecutive years of cohort enrollment primarily via referral trust.',
      'Matched tailored study plans to individual exam timelines and academic goals.',
    ],
  },
];

export const BIO_SOCIAL_MEDIA_CLIENTS: readonly BioCareerClientCard[] = [
  {
    id: 'smm-alopoth',
    company: 'ALOPOTH — EdTech',
    sector: 'Education Technology',
    roleTitle: 'Multi-Platform Social & Growth Lead',
    period: 'Aug 2026 – Present',
    status: 'Active',
    location: 'Dhania, Jatrabari, Dhaka',
    bullets: [
      'Manages publishing workflows across YouTube, Facebook, LinkedIn, and TikTok for nationwide student reach.',
      'Standardizes bilingual Bangla/English copy formatting, thumbnail packaging, and upload QA.',
      'Connects organic social visibility directly into student lead capture and program discovery.',
    ],
  },
  {
    id: 'smm-biztrade',
    company: 'BIZTRADE Advisory',
    sector: 'SME Compliance & Business Services',
    roleTitle: 'Social Funnel & Business Development',
    period: 'Jul 2026 – Aug 2026',
    status: 'Completed',
    location: 'Banani, Dhaka',
    bullets: [
      'Aligned Facebook social proof and Bangla testimonial content with commercial trade-license funnels.',
      'Structured social inquiry handling to convert page engagement into qualified BD consultations.',
      'Tracked content interaction signals to refine audience targeting and messaging angles.',
    ],
  },
  {
    id: 'smm-rht-portfolio',
    company: 'RHT Portfolio Brands',
    sector: 'Multi-Brand Digital Ecosystem',
    roleTitle: 'Social Architecture & BD Integration',
    period: 'Active Mandate',
    status: 'Active',
    location: 'Dhaka, Bangladesh',
    bullets: [
      'Designs distinct channel voices and visual grids for each independent operating brand.',
      'Integrates social content calendars with commercial outreach and partner acquisition goals.',
      'Applies AI-assisted production pipelines to keep publishing consistent across ventures.',
    ],
  },
];

export const BIO_INTERNSHIPS: readonly BioInternshipDetail[] = [
  {
    id: 'intern-bizdata',
    role: 'Digital Marketing Intern',
    company: 'BIZDATA INSIGHTS',
    parentGroup: 'D Impact Ventures Ltd.',
    period: 'Sep 2025 – Dec 2025',
    location: 'Chairman Bari, Banani, Dhaka',
    focus: 'Market Research, Campaign Analytics & A/B Experimentation',
    highlights: [
      'Supported infotech digital marketing campaigns through structured market and competitor research.',
      'Analyzed audience engagement datasets to identify high-performing messaging segments.',
      'Executed disciplined A/B tests across ad creatives and copy variations to improve campaign efficiency.',
      'Collaborated with cross-functional business intelligence analysts on actionable reporting.',
    ],
    tools: ['Meta Ads Manager', 'Campaign Analytics', 'A/B Testing', 'Market Research', 'KPI Reporting'],
  },
];

export const BIO_TRAININGS: readonly BioTrainingItem[] = [
  {
    id: 'tr-hypeskills',
    title: 'Meta Ads Campaign + Ecommerce Bootcamp',
    issuer: 'Hypeskills Agency',
    format: 'Online',
    status: 'Completed',
    focus: 'Full-funnel paid acquisition, audience segmentation, creative testing & ROAS optimization.',
  },
  {
    id: 'tr-alison-admin',
    title: 'Administrative Assistant Certification',
    issuer: 'Alison.com',
    format: 'Online',
    status: 'Completed',
    focus: 'Executive operations, structured documentation, scheduling systems & administrative workflows.',
  },
  {
    id: 'tr-alison-ba',
    title: 'Business Administration (Diploma-Equivalent)',
    issuer: 'Alison.com',
    format: 'Online',
    status: 'In Progress',
    focus: 'Organizational management, operational planning, finance fundamentals & commercial decision-making.',
  },
  {
    id: 'tr-seu-workshops',
    title: 'Applied Business Intelligence, Accounting & Leadership Workshops',
    issuer: 'Southeast University & Campus Initiatives',
    format: 'Offline',
    status: 'Completed',
    focus: 'In-person seminars covering financial analysis, corporate representation, and stakeholder communication.',
  },
];

export const BIO_PARTNER_CLIENTS: readonly BioPartnerClientItem[] = [
  {
    id: 'client-alopoth',
    name: 'ALOPOTH EdTech',
    relationship: 'Active',
    engagementType: 'Digital Growth & Content Operations',
    location: 'Dhaka, Bangladesh',
    summary:
      'Ongoing multi-platform growth management, video publishing infrastructure, and cross-channel QA for HSC & SSC education streams.',
    services: ['Multi-Platform Publishing', 'Editorial QA', 'Audience Growth'],
  },
  {
    id: 'client-biztrade',
    name: 'BIZTRADE Advisory',
    relationship: 'Previous',
    engagementType: 'Paid Acquisition & Business Intelligence',
    location: 'Banani, Dhaka',
    summary:
      'In-person commercial analytics and full-funnel Meta Ads SME trade-license lead generation framework.',
    services: ['Meta Ads Playbook', 'BI Funnel Analytics', 'SME Lead Generation'],
  },
  {
    id: 'client-globanta',
    name: 'GLOBANTA360',
    relationship: 'Previous',
    engagementType: 'B2B Business Development Advisory',
    location: 'Gulshan, Dhaka',
    summary:
      'Direct agency client prospecting, corporate pitching, and partner pipeline cultivation.',
    services: ['B2B Outreach', 'Client Pitching', 'Pipeline Development'],
  },
  {
    id: 'client-armedangels',
    name: 'ARMEDANGELS Impact App',
    relationship: 'Previous',
    engagementType: 'Campaign Audit & Positioning',
    location: 'International / Remote',
    summary:
      'Strategic messaging review and campaign document restructuring to establish consistent brand narratives.',
    services: ['Campaign Audit', 'Copy Restructuring', 'Brand Clarity'],
  },
  {
    id: 'client-academic-cohorts',
    name: 'Private IELTS & Business Studies Clients',
    relationship: 'Previous',
    engagementType: 'In-Person Coaching & Academic Advisory',
    location: 'Dhaka, Bangladesh',
    summary:
      'Five years (2020–2025) of direct in-person mentorship across IELTS, Accounting, Finance, Management, and Marketing.',
    services: ['IELTS Preparation', 'Accounting & Finance', 'Executive English'],
  },
];

export const BIO_EMPLOYER_BRANDS: readonly BioEmployerBrandItem[] = [
  {
    id: 'eb-alopoth',
    name: 'ALOPOTH',
    parent: 'EdTech',
    relationship: 'Current',
    role: 'Digital Marketing Specialist',
    period: 'Aug 2026 – Present',
    sector: 'Education Technology',
    summary: 'Directing multi-platform digital publishing and growth operations across 4 core channels.',
  },
  {
    id: 'eb-rht',
    name: 'RHT Ventures Ltd.',
    parent: 'Parent Holding',
    relationship: 'Current',
    role: 'Founder & Managing Director',
    period: 'Active',
    sector: 'Holding & Venture Architecture',
    summary: 'Architecting and governing a multi-brand portfolio of independent digital & commercial ventures.',
  },
  {
    id: 'eb-biztrade',
    name: 'BIZTRADE',
    parent: 'D Impact Ventures Ltd.',
    relationship: 'Previous',
    role: 'BI Analyst & Digital Marketing Executive',
    period: 'Jul 2026 – Aug 2026',
    sector: 'SME Trade Advisory',
    summary: 'Led campaign analytics and built the Meta Ads SME lead-generation framework.',
  },
  {
    id: 'eb-globanta360',
    name: 'GLOBANTA360',
    parent: 'GLOBANTA',
    relationship: 'Previous',
    role: 'Business Development Associate',
    period: 'May 2026 – Aug 2026',
    sector: 'Marketing Agency',
    summary: 'Developed qualified B2B corporate pipelines and client partnerships.',
  },
  {
    id: 'eb-bizdata',
    name: 'BIZDATA INSIGHTS',
    parent: 'D Impact Ventures Ltd.',
    relationship: 'Previous',
    role: 'Digital Marketing Intern',
    period: 'Sep 2025 – Dec 2025',
    sector: 'Infotech & Analytics',
    summary: 'Executed market research, quantitative analysis, and A/B campaign optimization.',
  },
  {
    id: 'eb-zero-game-zone',
    name: 'Zero Game Zone',
    relationship: 'Previous',
    role: 'Sales Executive',
    period: '2021 – 2023',
    sector: 'Retail & Entertainment',
    summary: 'Delivered +40% sales target outperformance through consultative customer service.',
  },
];

export const BIO_GALLERY_ITEMS: readonly BioGalleryItem[] = [
  {
    id: 'gal-rht-hq',
    index: '01',
    mediaType: 'image',
    title: 'RHT Ventures Architectural Identity Direction',
    category: 'Brand Direction · Visual Art',
    clientOrBrand: 'RHT Ventures Ltd.',
    aspect: '16:9 Editorial',
    thumbnailUrl: STARTER_ASSETS.corporateHq,
    summary:
      'Atmospheric corporate identity framing and spatial lighting composition establishing the holding company aesthetic.',
    deliverables: ['Key Visual', 'Atmosphere Grading', 'Hero Composition'],
  },
  {
    id: 'gal-aether-visual',
    index: '02',
    mediaType: 'image',
    title: 'Aether — High-Contrast Brand Showcase Key Visual',
    category: 'Brand Identity · Campaign Art',
    clientOrBrand: 'RHT Portfolio Showcase',
    aspect: '16:10 Cover',
    thumbnailUrl: STARTER_ASSETS.brandAether,
    summary:
      'Clean geometric surface treatment and editorial color grading developed for digital product presentation.',
    deliverables: ['Cover Art', 'Color Grading', 'Layout Framing'],
  },
  {
    id: 'gal-veridian-visual',
    index: '03',
    mediaType: 'image',
    title: 'Veridian — Atmospheric Botanical Visual System',
    category: 'Visual Design · Art Direction',
    clientOrBrand: 'RHT Portfolio Showcase',
    aspect: '16:10 Cover',
    thumbnailUrl: STARTER_ASSETS.brandVeridian,
    summary:
      'Deep organic green palette direction balancing calm depth, crisp typography, and glass surfaces.',
    deliverables: ['Visual Direction', 'Surface Palette', 'Digital Assets'],
  },
  {
    id: 'gal-solstice-visual',
    index: '04',
    mediaType: 'image',
    title: 'Solstice — Editorial Launch Photography & Grading',
    category: 'Creative Direction · Post-Production',
    clientOrBrand: 'RHT Portfolio Showcase',
    aspect: '16:10 Cover',
    thumbnailUrl: STARTER_ASSETS.brandSolstice,
    summary:
      'Refined tonal finishing and editorial crop composition created for multi-channel brand storytelling.',
    deliverables: ['Photo Retouch', 'Color Finish', 'Campaign Pack'],
  },
  {
    id: 'gal-alopoth-reel',
    index: '05',
    mediaType: 'video',
    title: 'ALOPOTH EdTech — Multi-Platform Lecture & Short-Form Reels',
    category: 'Video Production · Social Cutdowns',
    clientOrBrand: 'ALOPOTH EdTech',
    aspect: '16:9 & 9:16',
    duration: 'Series · 4 Channels',
    thumbnailUrl: STARTER_ASSETS.brandAether,
    summary:
      'End-to-end edited educational video packages, hook cutdowns, thumbnail systems, and QA workflows for YouTube, Facebook, LinkedIn, and TikTok.',
    deliverables: ['YouTube Packaging', 'Short-Form Reels', 'Caption Systems'],
  },
  {
    id: 'gal-biztrade-ad-reel',
    index: '06',
    mediaType: 'video',
    title: 'BIZTRADE — Bangla Testimonial Performance Ad Creatives',
    category: 'Performance Video · Meta Ads',
    clientOrBrand: 'BIZTRADE Advisory',
    aspect: '1:1 & 9:16',
    duration: 'Paid Campaign Cut',
    thumbnailUrl: STARTER_ASSETS.corporateHq,
    summary:
      'Conversion-focused Bangla testimonial ad scripts, pacing direction, and visual callouts structured for SME lead generation.',
    deliverables: ['Ad Hook Edits', 'Bilingual Supers', 'A/B Variations'],
  },
];
