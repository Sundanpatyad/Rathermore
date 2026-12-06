export interface WorkCaseStudy {
  slug: string;
  title: string;
  client: string;
  year: string;
  category: string;
  services: string[];
  /** Poster still (also used wherever a static image is needed). */
  image: string;
  /** Live site this project links to. */
  href: string;
  summary: string;
  challenge?: string;
  approach?: string;
  deliverables: string[];
  metrics?: { label: string; value: number; suffix: string; prefix?: string }[];
  quote?: { text: string; author: string; role: string };
}

export interface ServiceDetail {
  id: string;
  category: "Strategy" | "Creative" | "Performance" | "Engineering";
  number: string;
  title: string;
  eyebrow: string;
  tagline: string;
  body: string;
  image: string;
  tags: string[];
  deliverables: string[];
  timeline: string;
  outcome: string;
}

export interface CareerRole {
  id: string;
  title: string;
  department: "Design" | "Strategy" | "Engineering" | "Growth";
  location: string;
  type: string;
  summary: string;
  responsibilities: string[];
  requirements: string[];
}

export interface BlogArticle {
  slug: string;
  title: string;
  category: "Brand Strategy" | "Performance" | "Design Systems";
  date: string;
  readTime: string;
  author: { name: string; role: string; avatar: string };
  image: string;
  excerpt: string;
  sections: { heading: string; body: string }[];
}

export const serviceDetails: ServiceDetail[] = [
  {
    id: "digital-marketing",
    category: "Performance",
    number: "01",
    title: "Digital Marketing",
    eyebrow: "Marketing Service",
    tagline: "Full-funnel demand engines built to compound.",
    body: "We turn audience insights into high-converting paid and organic campaigns that connect with the right buyers, lower acquisition cost, and scale revenue predictably.",
    image: "/images/fills/34a917c439e2997fcfbd56e6143d7efa0e1e6474.webp",
    tags: ["Paid Media & Campaigns", "Content Marketing", "Analytics & Reporting"],
    deliverables: [
      "Channel architecture and media mix modeling",
      "Creative testing sprints and hook matrices",
      "Live attribution dashboards and weekly pacing",
    ],
    timeline: "4 to 6 weeks to full velocity",
    outcome: "3.4x avg. blended ROAS across active accounts",
  },
  {
    id: "visual-identity",
    category: "Creative",
    number: "02",
    title: "Visual Identity",
    eyebrow: "Brand Craft",
    tagline: "Unmistakable systems that own shelf and screen.",
    body: "We craft distinctive visual identities across wordmarks, typography, color architecture, and art direction that capture what you stand for and make your brand impossible to ignore.",
    image: "/images/fills/37ad3fd2506e0e12635bc939d9c5bae7940043a3.png",
    tags: ["Logo & Identity Design", "Brand Guidelines", "Typography & Colour Systems"],
    deliverables: [
      "Primary and responsive logomark suite",
      "Editorial typography and color token system",
      "Interactive brand book and social templates",
    ],
    timeline: "5 to 8 weeks end-to-end",
    outcome: "2.1x lift in unprompted brand recall",
  },
  {
    id: "web-design-development",
    category: "Engineering",
    number: "03",
    title: "Web Design & Development",
    eyebrow: "Tech & Design Service",
    tagline: "Editorial websites engineered for speed and conversion.",
    body: "We design and build high-performing web experiences that pair expressive motion and tactile craft with sub-second page loads and conversion-focused user flows.",
    image: "/images/fills/646e9467a56030cb4763f5f58b64c17e61b83a12.png",
    tags: ["Website Performance", "Custom Development & Integrations", "UI/UX & Responsive Design"],
    deliverables: [
      "Conversion UX architecture and wireframes",
      "Next.js with interactive motion engineering",
      "CRM, analytics, and headless CMS integration",
    ],
    timeline: "6 to 10 weeks launch-ready",
    outcome: "+46% average demo conversion lift",
  },
  {
    id: "seo-performance",
    category: "Performance",
    number: "04",
    title: "SEO & Performance",
    eyebrow: "Growth Systems",
    tagline: "Compounding organic capture meets disciplined CRO.",
    body: "We combine technical search intelligence, programmatic content, and continuous experimentation to capture high-intent demand and turn existing traffic into pipeline.",
    image: "/images/fills/b98ac1916d37c1d413385fcaaed5cd1a4a1274d5.png",
    tags: ["Conversion Optimisation", "Performance Marketing", "Search Engine Optimisation"],
    deliverables: [
      "Technical crawl and Core Web Vitals overhaul",
      "High-intent topic clusters and landing pages",
      "Experimentation roadmap and funnel diagnostics",
    ],
    timeline: "90-day compounding sprint",
    outcome: "+185% non-branded organic pipeline growth",
  },
  {
    id: "brand-strategy",
    category: "Strategy",
    number: "05",
    title: "Brand Strategy",
    eyebrow: "Positioning & Voice",
    tagline: "Sharp positioning that turns category noise into advantage.",
    body: "We uncover what separates your brand from the crowd and translate it into a sharp positioning strategy, messaging hierarchy, and go-to-market narrative.",
    image: "/images/fills/8e3495f42c1d8faef299262a2966f291c664063a.png",
    tags: ["Brand Voice & Messaging", "Brand Positioning", "Market & Audience Research"],
    deliverables: [
      "Customer interviews and competitor white-space map",
      "Category positioning and value proposition matrix",
      "Tone of voice playbook and founder narrative",
    ],
    timeline: "3 to 4 weeks strategy lock",
    outcome: "Aligned leadership, sales, and creative teams",
  },
];

export const engagementModels = {
  sprint: {
    label: "Growth Sprint",
    cadence: "4 to 8 Weeks",
    ideal: "Rebrands, product launches, and flagship websites",
    summary: "A dedicated senior pod shipping one high-impact milestone from positioning to launch.",
    highlights: [
      "Fixed scope with clear weekly milestones",
      "Direct Slack and Figma collaboration",
      "Complete handoff and team enablement",
    ],
  },
  retainer: {
    label: "Embedded Partner",
    cadence: "Quarterly Partnership",
    ideal: "Continuous campaign scaling, CRO, and creative velocity",
    summary: "Your fractional growth, creative, and engineering team working on weekly shipping rhythms.",
    highlights: [
      "Always-on creative and paid experimentation",
      "Bi-weekly executive growth reviews",
      "Priority access to full-stack specialists",
    ],
  },
} as const;

export const workCaseStudies: WorkCaseStudy[] = [
  {
    slug: "cake-art-studio",
    title: "Cake Art Studio",
    client: "Cake Art Studio",
    year: "2026",
    category: "Website Design & Development",
    services: ["Web design", "Web development", "WhatsApp ordering"],
    image: "/videos/projects/cake-art-studio-v3-poster.jpg",
    href: "https://cakeartstudio.com.au/",
    summary:
      "A warm, image-led website for a custom cake studio, with WhatsApp ordering built in so customers can go from browsing the cakes to placing an order in a tap.",
    deliverables: ["Website design", "Website development", "WhatsApp ordering flow", "Mobile-first layout"],
  },
  {
    slug: "innzo",
    title: "Innzo",
    client: "Innzo",
    year: "2026",
    category: "Product Website & UI/UX",
    services: ["Product design", "Web design", "Web development"],
    image: "/videos/projects/innzo-v3-poster.jpg",
    href: "https://innzoweb.vercel.app/",
    summary:
      "A product website for a hospitality platform built for restaurants, inns and boutique hotels, telling the product story clearly and showing the dashboard front and centre.",
    deliverables: ["Product website", "UI/UX design", "Web development", "Responsive design"],
  },
  {
    slug: "blue-boar-inn",
    title: "The Blue Boar Inn",
    client: "The Blue Boar Inn",
    year: "2026",
    category: "Hospitality Website",
    services: ["Web design", "Web development", "Hospitality website"],
    image: "/videos/projects/blue-boar-inn-v3-poster.jpg",
    href: "https://theblueboar.co.uk/",
    summary:
      "A hospitality website for a historic country inn in Warwickshire, with editorial type and photography that carry the character of the place and make booking easy.",
    deliverables: ["Website design", "Website development", "Booking journey", "Mobile-first layout"],
  },
  {
    slug: "awakening-classes",
    title: "Awakening Classes",
    client: "Awakening Classes",
    year: "2026",
    category: "EdTech Platform",
    services: ["Web design", "Web development", "EdTech platform"],
    image: "/videos/projects/awakening-classes-v3-poster.jpg",
    href: "https://awakeningclasses.in/",
    summary:
      "An exam-prep platform with study material, mock tests and AI-powered explanations, designed so students can find what they need and start studying quickly.",
    deliverables: ["Platform website", "Web design", "Web development", "Study-material storefront"],
  },
  {
    slug: "function-flow",
    title: "Function Flow",
    client: "Function Flow",
    year: "2026",
    category: "SaaS Product Website",
    services: ["Product design", "Web design", "Web development"],
    image: "/videos/projects/function-flow-poster.jpg",
    href: "/work/function-flow",
    summary:
      "A product site for an ops and workflow platform — clear narrative, sharp UI moments, and a path from problem to product that feels inevitable.",
    deliverables: ["Product website", "UI/UX design", "Web development", "Responsive design"],
  },
];

export const careerPerks = [
  {
    title: "Remote-First, Globally Synced",
    body: "Work from London, New York, or wherever your craft peaks, with intentional async rituals and zero micromanagement.",
  },
  {
    title: "Senior Craft Only",
    body: "No bloated layers. Strategists, designers, and engineers collaborate directly alongside ambitious founders.",
  },
  {
    title: "Annual Learning & Gear Stipend",
    body: "£2,000 yearly budget for conferences, hardware upgrades, type foundries, and courses that sharpen your edge.",
  },
  {
    title: "Real Ownership & Profit Share",
    body: "When our work moves client numbers and the agency grows, every builder on the team shares the upside.",
  },
] as const;

export const careerRoles: CareerRole[] = [
  {
    id: "senior-brand-designer",
    title: "Senior Brand & Motion Designer",
    department: "Design",
    location: "London / Remote (UK & EU)",
    type: "Full-Time",
    summary:
      "Lead visual identity systems, editorial art direction, and kinetic motion languages for high-growth consumer and tech brands.",
    responsibilities: [
      "Own end-to-end brand identity creation from moodboards to comprehensive design systems",
      "Craft expressive typography, packaging, and motion guidelines in Figma and After Effects",
      "Partner directly with Creative Directors and engineers to bring static systems alive on web",
    ],
    requirements: [
      "4+ years at a brand studio or high-craft creative agency",
      "Portfolio demonstrating strong typographic rigor and systematic visual thinking",
      "Fluency in Figma; motion tools (After Effects, Rive, or Lottie) are a strong plus",
    ],
  },
  {
    id: "creative-strategist",
    title: "Brand & Growth Strategist",
    department: "Strategy",
    location: "Remote (UK / US East)",
    type: "Full-Time",
    summary:
      "Uncover category white space, write sharp positioning playbooks, and bridge qualitative insight with measurable performance.",
    responsibilities: [
      "Run stakeholder interviews, audience research, and competitive landscape audits",
      "Author positioning narratives, messaging hierarchies, and creative briefs",
      "Collaborate with paid media leads to translate insight into winning ad angles",
    ],
    requirements: [
      "3+ years leading brand or growth strategy for D2C, SaaS, or venture-backed startups",
      "Clear, jargon-free writer who can distill complex markets into one crisp thesis",
      "Comfort reading attribution data alongside cultural signals",
    ],
  },
  {
    id: "creative-frontend-engineer",
    title: "Creative Frontend Engineer (Next.js / WebGL)",
    department: "Engineering",
    location: "Remote",
    type: "Full-Time",
    summary:
      "Build tactile, 60fps editorial websites and interactive product showcases using React, Next.js, Motion, and shaders.",
    responsibilities: [
      "Translate ambitious Figma prototypes into pixel-accurate, accessible production code",
      "Architect scroll-linked animations, WebGL transitions, and micro-interactions",
      "Maintain Core Web Vitals excellence across desktop and mobile viewports",
    ],
    requirements: [
      "Deep mastery of TypeScript, React, Next.js App Router, and Tailwind CSS",
      "Strong eye for spacing, easing curves, and typography",
      "Experience with Framer Motion, Lenis, or Three.js / GLSL shaders",
    ],
  },
  {
    id: "paid-media-director",
    title: "Performance Media Lead",
    department: "Growth",
    location: "London / Hybrid",
    type: "Full-Time",
    summary:
      "Design full-funnel acquisition architectures across Meta, TikTok, Google, and programmatic channels for scaling brands.",
    responsibilities: [
      "Own media allocation, creative testing roadmaps, and CAC/LTV forecasting",
      "Brief video editors and designers weekly based on hook rate and hold rate data",
      "Present crisp weekly growth insights directly to client founders",
    ],
    requirements: [
      "4+ years managing £50k+/mo multi-channel budgets",
      "Deep understanding of creative-led media buying and incrementality testing",
      "Obsession with unit economics over vanity metrics",
    ],
  },
];

export const blogArticles: BlogArticle[] = [
  {
    slug: "category-of-one",
    title: "Why Generic Positioning Costs More Than Bad Ads",
    category: "Brand Strategy",
    date: "November 2026",
    readTime: "5 min read",
    author: { name: "Katherin", role: "Founder", avatar: "/images/about/katherin.jpg" },
    image: "/images/projects/enigmatic-landscape.webp",
    excerpt:
      "Most brands try to optimize CPMs when their real bottleneck is sounding identical to every competitor in the feed.",
    sections: [
      {
        heading: "The hidden tax of blending in",
        body: "When two products look interchangeable in a 1.5-second scroll, the auction becomes a pure bidding war. Sharp positioning lowers acquisition costs before a single media dollar is spent because buyers immediately recognize who the brand is for, and who it is not for.",
      },
      {
        heading: "Build from a sharp point of view",
        body: "At Rathermore, every engagement begins by stripping away borrowed category cliches. We interview real customers, map the emotional friction behind switching, and craft visual and verbal codes that cannot be mistaken for anyone else.",
      },
      {
        heading: "Where strategy meets execution",
        body: "Positioning only matters if it survives contact with your landing page, your ad hooks, and your onboarding flow. Connect the narrative end-to-end and every channel starts compounding.",
      },
    ],
  },
  {
    slug: "motion-that-converts",
    title: "Tactile Motion: Designing Websites People Feel",
    category: "Design Systems",
    date: "October 2026",
    readTime: "4 min read",
    author: { name: "Ananya Shaunak", role: "Creative Director", avatar: "/images/about/ananya.webp" },
    image: "/images/projects/terrace.webp",
    excerpt:
      "Motion should never be decoration. Done with restraint and spring physics, it clarifies hierarchy and builds instant brand authority.",
    sections: [
      {
        heading: "Physics over keyframes",
        body: "Linear fades feel mechanical. Spring-driven transitions and velocity-aware reveals mirror how physical objects move, subtly signaling craftsmanship and care.",
      },
      {
        heading: "Respecting scroll momentum",
        body: "Whether pinning a process deck or expanding a showreel, scroll-driven interactions must stay 1:1 with the user's thumb or trackpad, never hijacking control or introducing layout jumps.",
      },
    ],
  },
  {
    slug: "creative-testing-velocity",
    title: "The Weekly Creative Testing System Behind 4x ROAS",
    category: "Performance",
    date: "September 2026",
    readTime: "6 min read",
    author: { name: "Sundan Sharma", role: "Technical Head", avatar: "/images/about/sundan.jpg" },
    image: "/images/projects/emus-portrait.webp",
    excerpt:
      "How separating hook experiments from body proof turns paid social from guesswork into a repeatable growth system.",
    sections: [
      {
        heading: "Isolate one variable at a time",
        body: "Changing the opening three seconds, the headline, and the offer simultaneously makes winning ads impossible to replicate. Test hooks in cohorts, then graduate winners into polished variants.",
      },
      {
        heading: "Close the loop with landing pages",
        body: "The fastest way to break a high-CTR ad is sending clicks to a generic homepage. Pair every winning angle with a dedicated message-matched landing section.",
      },
    ],
  },
];

export const privacySections = [
  {
    id: "overview",
    title: "1. Information We Collect",
    body: "When you submit a project inquiry, newsletter email, or career application on Rathermore, we collect the contact details you voluntarily provide, such as your name, email address, selected service, and message content, alongside standard privacy-preserving technical diagnostics.",
  },
  {
    id: "usage",
    title: "2. How We Use Information",
    body: "We use your information strictly to respond to project inquiries, evaluate career applications, deliver requested editorial updates, and maintain website reliability and security. We never sell, rent, or broker personal data to third parties.",
  },
  {
    id: "retention",
    title: "3. Data Retention & Security",
    body: "Inquiry records and correspondence are retained only as long as necessary to fulfill client communications or legal obligations, protected with industry-standard transport encryption and access controls.",
  },
  {
    id: "rights",
    title: "4. Your Rights & Contact",
    body: "Under UK GDPR and applicable privacy laws, you may request access, correction, or deletion of your personal data at any time by writing to help@rathermore.com.",
  },
] as const;

export const termsSections = [
  {
    id: "acceptance",
    title: "1. Scope of Terms",
    body: "By accessing and browsing the Rathermore website, you agree to these Terms & Conditions. Project engagements, creative deliverables, and retainer scopes are governed by separate written Master Service Agreements.",
  },
  {
    id: "ip",
    title: "2. Intellectual Property",
    body: "All visual identities, case study imagery, copywriting, typography layouts, and interactive software displayed on this site remain the intellectual property of Rathermore or respective client partners unless explicitly licensed.",
  },
  {
    id: "accuracy",
    title: "3. Case Studies & Metrics",
    body: "Published performance metrics reflect documented outcomes achieved for specific client campaigns during stated periods and do not constitute an unconditional guarantee of future commercial results.",
  },
  {
    id: "governing-law",
    title: "4. Governing Law",
    body: "These terms are governed by the laws of England and Wales. Questions regarding these terms may be directed to help@rathermore.com.",
  },
] as const;
