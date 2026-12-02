export const navLinks = [
  { label: "Service", href: "/services" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Career", href: "/career" },
] as const;

export const ticker = [
  "Web Design",
  "Branding",
  "Marketing",
  "Content",
  "Digital Marketing",
  "PR",
  "Web Development",
] as const;

export const footer = {
  blurb:
    "We don't do generic. Every Brand we touch gets a strategy built from scratch, obsessed with data and executed with precision, until the numbers actually move.",
  formTitle: "Let's start working",
  formNote: "No spam. Just great content.",
  emailPlaceholder: "Enter your email",
  columns: [
    {
      title: "Main Pages",
      links: [
        { label: "About", href: "/about" },
        { label: "Work", href: "/work" },
        { label: "Services", href: "/services" },
        { label: "Career", href: "/career" },
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "CMS Pages",
      links: [
        { label: "Work Details", href: "/work/alongside" },
        { label: "Blog Details", href: "/blog/category-of-one" },
      ],
    },
    {
      title: "Utility Pages",
      links: [
        { label: "404", href: "/404" },
        { label: "Coming Soon", href: "/coming-soon" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy Policy", href: "/privacy-policy" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
    },
    {
      title: "Social Links",
      links: [
        { label: "Facebook", href: "https://facebook.com" },
        { label: "Instagram", href: "https://instagram.com" },
        { label: "Twitter / X", href: "https://x.com" },
        { label: "LinkedIn", href: "https://linkedin.com" },
      ],
    },
  ],
  contact: {
    title: "Have a question?",
    phone: "020 5691 2456",
    hours: "Monday to Friday, 9am to 5pm",
    email: "help@GrowthLab.com",
    emailNote: "We aim to reply in 24 hours",
    press: "press@GrowthLab.com",
    pressNote: "Press and media inquires",
  },
} as const;
