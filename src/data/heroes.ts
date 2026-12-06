import type { HeroImageKey } from "@/data/heroImages";
import { aboutHero } from "@/data/about";

export type HeroCta = { label: string; href: string };

export type PageHeroContent = {
  image: HeroImageKey;
  eyebrow: string;
  /** Headline lines; each animates in on its own. */
  headline: readonly string[];
  /** Word(s) inside the last line painted in brand orange. */
  accent?: string;
  sub: string;
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
};

/** Hero copy for every inner page. Written from each page's own content, no invented claims. */
export const pageHeroes = {
  services: {
    image: "services",
    eyebrow: "Services",
    headline: ["End-to-end craft", "built to move numbers."],
    accent: "move numbers.",
    sub: "Digital marketing, visual identity, web design, SEO and brand strategy, joined up by one team.",
    primaryCta: { label: "Book a Discovery Call", href: "/contact" },
    secondaryCta: { label: "Explore Case Studies", href: "/work" },
  },
  work: {
    image: "work",
    eyebrow: "Selected Work",
    headline: ["Brands shaped to", "own their category."],
    accent: "own their category.",
    sub: "Different businesses, different challenges, no borrowed answers. Real websites, built from scratch.",
    primaryCta: { label: "View the projects", href: "#work-content" },
    secondaryCta: { label: "Start a project", href: "/contact" },
  },
  about: {
    image: "about",
    eyebrow: aboutHero.label,
    headline: aboutHero.headline,
    accent: aboutHero.accent,
    sub: aboutHero.sub,
    primaryCta: aboutHero.primaryCta,
    secondaryCta: aboutHero.secondaryCta,
  },
  contact: {
    image: "contact",
    eyebrow: "Contact Us",
    headline: ["Let's build something", "that actually works."],
    accent: "actually works.",
    sub: "Tell us about your project, and we'll make the next step as smooth as possible.",
    primaryCta: { label: "Tell us about your project", href: "#contact-content" },
    secondaryCta: { label: "See our work", href: "/work" },
  },
  career: {
    image: "career",
    eyebrow: "Careers",
    headline: ["Not made to", "fit the mould."],
    accent: "fit the mould.",
    sub: "We value the question nobody thought to ask. Come as you are, and bring something only you can.",
    primaryCta: { label: "See open roles", href: "#open-roles" },
    secondaryCta: { label: "About Rathermore", href: "/about" },
  },
  blog: {
    image: "blog",
    eyebrow: "Journal & Insights",
    headline: ["Sharp thinking on brand,", "motion, and scale."],
    accent: "motion, and scale.",
    sub: "Notes on brand positioning, tactile web motion and high-velocity creative testing.",
    primaryCta: { label: "Read the journal", href: "#blog-content" },
    secondaryCta: { label: "Work with us", href: "/contact" },
  },
  terms: {
    image: "legal",
    eyebrow: "Legal",
    headline: ["Terms & Conditions"],
    sub: "The terms that govern your use of the Rathermore website.",
  },
  privacy: {
    image: "legal",
    eyebrow: "Legal",
    headline: ["Privacy Policy"],
    sub: "How Rathermore collects, uses and protects personal information.",
  },
} as const satisfies Record<string, PageHeroContent>;

export type PageHeroKey = keyof typeof pageHeroes;

/* ------------------------------------------------------------------ */
/* Award-style heroes (v2). Copy reused from each page; no invented claims. */
/* ------------------------------------------------------------------ */

export const servicesHero = {
  eyebrow: "Services",
  lead: "End-to-end craft for",
  rotating: ["Brands.", "Websites.", "Content.", "Growth."],
  tail: "built to move numbers.",
  sub: pageHeroes.services.sub,
  chips: ["Digital Marketing", "Visual Identity", "Web Design & Development", "SEO & Performance", "Brand Strategy"],
  primaryCta: pageHeroes.services.primaryCta,
  secondaryCta: pageHeroes.services.secondaryCta,
} as const;

export const workHero = {
  eyebrow: "Selected Work",
  headline: "Brands shaped to",
  accent: "own their category.",
  sub: pageHeroes.work.sub,
  primaryCta: pageHeroes.work.primaryCta,
  secondaryCta: pageHeroes.work.secondaryCta,
} as const;

/** Numbers already shown on the About page (stat tiles). */
export const aboutHeroStats: readonly { sub: string; count?: number; suffix?: string; label?: string }[] = [
  { label: "UK", sub: "Based. Globally Minded" },
  { count: 5, suffix: "+", sub: "Core Creative Services" },
  { count: 360, suffix: "°", sub: "Integrated Marketing Approach" },
  { count: 100, suffix: "%", sub: "Commitment to Creativity" },
];

export const contactHero = {
  eyebrow: "Contact Us",
  marquee: "Let's talk",
  headline: "Let's build something that",
  accent: "actually works.",
  sub: pageHeroes.contact.sub,
  orbit: "Start a project",
  location: "UK-based · Globally minded",
  primaryCta: pageHeroes.contact.primaryCta,
  secondaryCta: pageHeroes.contact.secondaryCta,
} as const;

export const careerHero = {
  eyebrow: "Careers",
  headline: ["Not made", "to fit the", "mould."],
  sub: pageHeroes.career.sub,
  badge: "We're hiring",
  hint: "Drag the stickers",
  /** Perks + teams straight from the Careers page. */
  stickers: [
    "Remote-first",
    "Design",
    "Senior craft only",
    "Strategy",
    "Learning stipend",
    "Engineering",
    "Profit share",
    "Growth",
  ],
  primaryCta: pageHeroes.career.primaryCta,
  secondaryCta: pageHeroes.career.secondaryCta,
} as const;

export const blogHero = {
  eyebrow: "Journal & Insights",
  masthead: "The Rathermore Journal",
  topics: "Brand · Motion · Scale",
  headline: ["Sharp thinking", "on brand, motion,", "and scale."],
  sub: pageHeroes.blog.sub,
  primaryCta: pageHeroes.blog.primaryCta,
  secondaryCta: pageHeroes.blog.secondaryCta,
} as const;
