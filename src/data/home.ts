import { faqContent } from "./faq";

/** Legacy section data + interactive FAQ used by FigmaScreen. */

export const hero = {
  year: "SINCE 2019",
  kicker: "GERMANY, USA, UK",
  wordmark: "/images/hero/marketing-wordmark.svg",
  portrait: "/images/hero/portrait.jpg",
  glow: "/images/hero/glow.jpg",
  body: "We don't do generic. Every brand we touch gets a strategy built from scratch, obsessed with data, and executed with precision, until the numbers actually move.",
  statement: "We don't do generic. Every Brand we touch gets a strategy built from scratch.",
  points: [
    { title: "Clarity", text: "in positioning" },
    { title: "One", text: "obsessive craft" },
    { title: "Zero", text: "generic work" },
  ],
  pills: ["/VISUAL IDENTITY", "/PERFORMANCE ADS", "/SOCIAL MEDIA", "/SEO & GROWTH", "/BRAND STRATEGY"],
};

export const clients = {
  title: "Our Clients",
  body: "Worked with 50+ brands across multiple industries",
  meta: "Brand • Ecommerce • Service • Local Businesses",
  logo: "/images/clients/logo-mark.svg",
  logoAlt: "Client logo",
};

export const homeProcess = {
  title: "Our Process",
  body: "A disciplined four step framework that eliminates guesswork and delivers predictable growth.",
  steps: [
    { n: "01", title: "Discover", text: "We begin with curiosity, not assumptions. Understanding your business, challenging perspectives and uncovering opportunities that aren't immediately obvious.", image: "/images/process/discover.jpg" },
    { n: "02", title: "Strategize", text: "We turn insight into direction. Establishing where your brand needs to go, who it needs to reach and what it takes to get there.", image: "/images/process/strategize.jpg" },
    { n: "03", title: "Execute", text: "This is where thinking takes shape. We translate strategy into identities, experiences and campaigns that make people pay attention.", image: "/images/process/execute.jpg" },
    { n: "04", title: "Optimize", text: "Good work never stands still. We measure, learn and refine, building on what works and continually finding better ways forward.", image: "/images/process/optimize.jpg" },
  ],
};

export const services = {
  title: "What we offer / Service",
  body: "End to end solutions to build, grow, and scale your brand",
  dots: "/images/services/dots.png",
  mobileEyebrow: "Services",
  mobileTitle: "What we offer",
  items: [
    {
      title: "Digital Marketing",
      eyebrow: "Marketing Service",
      body: "We turn insights into impactful campaigns that connect with the right people, drive meaningful engagement and deliver measurable growth.",
      tags: ["Paid Media & Campaigns", "Content Marketing", "Analytics & Reporting"],
      image: "/images/fills/34a917c439e2997fcfbd56e6143d7efa0e1e6474.webp",
    },
    {
      title: "Visual Identity",
      eyebrow: "Marketing Service",
      body: "We create distinctive visual identities that capture who you are, communicate what you stand for and make your brand impossible to overlook.",
      tags: ["Logo & Identity Design", "Brand Guidelines", "Typography & Colour Systems"],
      image: "/images/fills/37ad3fd2506e0e12635bc939d9c5bae7940043a3.png",
    },
    {
      title: "Web Design & Development",
      eyebrow: "Tech & Design Service",
      body: "We create visually distinctive, high-performing websites that blend creative design with seamless functionality, delivering exceptional user experiences that drive engagement, conversions and business growth.",
      tags: ["Website Performance", "Custom Development & Integrations", "UI/UX & Responsive Design"],
      image: "/images/fills/646e9467a56030cb4763f5f58b64c17e61b83a12.png",
    },
    {
      title: "SEO & Performance",
      eyebrow: "Marketing Service",
      body: "We combine search intelligence, data and continuous optimisation to increase your visibility, attract relevant traffic and unlock sustainable digital growth.",
      tags: ["Conversion Optimisation", "Performance Marketing", "Search Engine Optimisation"],
      image: "/images/fills/b98ac1916d37c1d413385fcaaed5cd1a4a1274d5.png",
    },
    {
      title: "Brand Strategy",
      eyebrow: "Marketing Service",
      body: "We uncover what makes your brand different and turn it into a clear, compelling strategy that shapes perception, builds relevance and drives growth.",
      tags: ["Brand Voice & Messaging", "Brand Positioning", "Market & Audience Research"],
      image: "/images/fills/8e3495f42c1d8faef299262a2966f291c664063a.png",
    },
  ],
};

export const projects = {
  eyebrow: "Selected work",
  title: "Projects, Works",
  items: [
    { title: "Cake Art Studio", year: "2026", services: ["Web design", "Web development"], image: "/videos/projects/cake-art-studio-v3-poster.jpg" },
    { title: "Innzo", year: "2026", services: ["Product design", "Web development"], image: "/videos/projects/innzo-v3-poster.jpg" },
    { title: "The Blue Boar Inn", year: "2026", services: ["Web design", "Web development"], image: "/videos/projects/blue-boar-inn-v3-poster.jpg" },
    { title: "Awakening Classes", year: "2026", services: ["Web design", "Web development"], image: "/videos/projects/awakening-classes-v3-poster.jpg" },
    { title: "Function Flow", year: "2026", services: ["Product design", "Web development"], image: "/videos/projects/function-flow-poster.jpg" },
  ],
};

/**
 * Showcase videos (1080p30) for live client projects,
 * keyed by project slug. Used by the home Projects stack and the Work pages.
 */
export const projectMedia = {
  "cake-art-studio": {
    mp4: "/videos/projects/cake-art-studio-v3-1080p30.mp4",
    webm: "/videos/projects/cake-art-studio-v3-1080p30.webm",
    poster: "/videos/projects/cake-art-studio-v3-poster.jpg",
  },
  innzo: {
    mp4: "/videos/projects/innzo-v3-1080p30.mp4",
    webm: "/videos/projects/innzo-v3-1080p30.webm",
    poster: "/videos/projects/innzo-v3-poster.jpg",
  },
  "blue-boar-inn": {
    mp4: "/videos/projects/blue-boar-inn-v3-1080p30.mp4",
    webm: "/videos/projects/blue-boar-inn-v3-1080p30.webm",
    poster: "/videos/projects/blue-boar-inn-v3-poster.jpg",
  },
  "awakening-classes": {
    mp4: "/videos/projects/awakening-classes-v3-1080p30.mp4",
    webm: "/videos/projects/awakening-classes-v3-1080p30.webm",
    poster: "/videos/projects/awakening-classes-v3-poster.jpg",
  },
  "function-flow": {
    mp4: "/videos/projects/function-flow-1080p30.mp4",
    webm: "/videos/projects/function-flow-1080p30.webm",
    poster: "/videos/projects/function-flow-poster.jpg",
  },
} as const;

export type ProjectSlug = keyof typeof projectMedia;

/**
 * Real client work shown in the stacked "Projects" cards (desktop Figma stack + phone stack).
 * Edit here to change the heading, year, services, or link of a card.
 */
export const stackProjects = [
  {
    slug: "cake-art-studio",
    title: "Cake Art Studio",
    year: "2026",
    services: ["Web design", "Web development", "WhatsApp ordering"],
    href: "https://cakeartstudio.com.au/",
    summary: "A website for a custom cake studio, with ordering straight to WhatsApp.",
    sector: "Bakery · Australia",
    accent: "#F2C6B4",
  },
  {
    slug: "innzo",
    title: "Innzo",
    year: "2026",
    services: ["Product design", "Web design", "Web development"],
    href: "https://innzoweb.vercel.app/",
    summary: "A product site for an all-in-one hospitality platform: rooms, EPOS, stock and guests.",
    sector: "Hospitality software",
    accent: "#C9CFF5",
  },
  {
    slug: "blue-boar-inn",
    title: "The Blue Boar Inn",
    year: "2026",
    services: ["Web design", "Web development", "Hospitality website"],
    href: "https://theblueboar.co.uk/",
    summary: "A warm, bookable home online for a traditional English country inn.",
    sector: "Pub & inn · UK",
    accent: "#C8D8CC",
  },
  {
    slug: "awakening-classes",
    title: "Awakening Classes",
    year: "2026",
    services: ["Web design", "Web development", "EdTech platform"],
    href: "https://awakeningclasses.in/",
    summary: "An exam-prep platform with mock tests, study packs and daily practice sheets.",
    sector: "EdTech · India",
    accent: "#F5D9A8",
  },
  {
    slug: "function-flow",
    title: "Function Flow",
    year: "2026",
    services: ["Product design", "Web design", "Web development"],
    href: "/work/function-flow",
    summary: "A product and marketing site for a workflow tool, designed and built end to end.",
    sector: "Product · SaaS",
    accent: "#D9D2F2",
  },
] as const satisfies readonly {
  slug: ProjectSlug;
  title: string;
  year: string;
  services: readonly string[];
  href: string;
  summary: string;
  sector: string;
  accent: string;
}[];

export const awards = {
  eyebrow: "Recognition",
  title: "Awards & Mentions",
  icons: [
    { src: "/images/awards/1.svg", alt: "Award 1" },
    { src: "/images/awards/2.svg", alt: "Award 2" },
    { src: "/images/awards/3.svg", alt: "Award 3" },
    { src: "/images/awards/4.svg", alt: "Award 4" },
    { src: "/images/awards/5.svg", alt: "Award 5" },
    { src: "/images/awards/6.svg", alt: "Award 6" },
  ],
};

export const testimonials = [
  {
    name: "Michael Torres",
    place: "Austin, TX",
    quote: "They answered all my questions, no matter how small, and never made me feel rushed or pressured.",
    image: "/images/testimonials/1.jpg",
    panel: "black" as const,
  },
  {
    name: "Jessica Chen",
    place: "Portland, OR",
    quote: "They explained everything clearly, found options I actually loved, and made sure I understand everything.",
    image: "/images/testimonials/2.jpg",
    panel: "orange" as const,
  },
  {
    name: "Emily Rodriguez",
    place: "Nashville, TN",
    quote: "They handled the photography, pricing, and negotiations while I just focused on packing.",
    image: "/images/testimonials/3.jpg",
    panel: "white" as const,
  },
];

export const cta = {
  image: "/images/cta/sculpture.png",
  title: "Ready to Grow Your Brand?",
  body: "Let's build something that actually works.",
};

export const faq = {
  title: faqContent.title,
  body: faqContent.body,
  tabs: faqContent.tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
    items: tab.items.map((item) => ({ q: item.q, a: item.a })),
  })),
};
