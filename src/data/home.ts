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

export const process = {
  title: "Our Process",
  body: "A disciplined four step framework that eliminates guesswork and delivers predictable growth.",
  steps: [
    { n: "01", title: "Discover", text: "We go deep into your brand, market, audience, and competitors.", image: "/images/process/discover.jpg" },
    { n: "02", title: "Strategize", text: "We build a precise roadmap before a single dollar is spent.", image: "/images/process/strategize.jpg" },
    { n: "03", title: "Execute", text: "Designers, strategists, and media buyers launch with detail.", image: "/images/process/execute.jpg" },
    { n: "04", title: "Optimize", text: "We track every metric, kill what doesn’t work, scale what does.", image: "/images/process/optimize.jpg" },
  ],
};

export const services = {
  title: "What we offer / Service",
  body: "End to end solutions to build, grow, and scale your brand",
  dots: "/images/services/dots.png",
  mobileEyebrow: "Services",
  mobileTitle: "What we offer",
};

export const projects = {
  eyebrow: "Selected work",
  title: "Projects, Works",
  items: [
    { title: "Alongside", year: "2024", services: ["Visual Identity"], image: "/images/projects/alongside.jpg" },
    { title: "Hypertech", year: "2024", services: ["Digital Marketing"], image: "/images/projects/hypertech.jpg" },
    { title: "Redefine Flow", year: "2023", services: ["Brand Strategy"], image: "/images/projects/redefine.jpg" },
    { title: "Recap", year: "2023", services: ["Media Planning"], image: "/images/projects/recap.jpg" },
  ],
};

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
