/** Interactive homepage FAQ — content from the Rathermore FAQ design boards. */

export const faqContent = {
  title: "Frequently Asked Question",
  body: "Frequently asked questions about Rathermore services",
  tabs: [
    {
      id: "general",
      label: "General",
      items: [
        {
          q: "What exactly does Rathermore do?",
          a: "We are a creative agency specializing in design, development, and growth for digital products. We help companies launch their products and scale them to a wide audience.",
        },
        {
          q: "What types of businesses do you work with?",
          a: "We partner with startups, scale-ups, and established brands across ecommerce, SaaS, services, and local businesses that want sharper positioning and measurable growth.",
        },
        {
          q: "What makes Rathermore different?",
          a: "We don’t do generic templates. Every engagement starts from scratch — strategy, creative, and performance — so the work fits your brand and actually moves the numbers.",
        },
        {
          q: "Can we work together remotely?",
          a: "Yes. Most of our clients work with us fully remote across time zones, with clear rituals, shared tools, and async updates so nothing stalls.",
        },
        {
          q: "How do I get started?",
          a: "Send a short brief through Contact Us Today. We’ll reply with next steps, a discovery call, and a scoped proposal if we’re a good fit.",
        },
      ],
    },
    {
      id: "services",
      label: "Services",
      items: [
        {
          q: "What services do you offer?",
          a: "We offer UI/UX design, full-stack development, branding, and digital marketing services to help your business grow.",
        },
        {
          q: "Can I choose just one service?",
          a: "Absolutely. You can hire us for a single workstream — brand, site, or performance — or combine them into one end-to-end engagement.",
        },
        {
          q: "Can you help with an existing business?",
          a: "Yes. We audit what’s already live, keep what works, and rebuild or optimize the parts that are holding growth back.",
        },
        {
          q: "Do you design and develop websites?",
          a: "Yes — from marketing sites and landing pages to more complex product experiences, designed and built to convert.",
        },
        {
          q: "Can you manage our social media?",
          a: "We can own social strategy, creative, and paid amplification. Day-to-day community management is available on retainer when needed.",
        },
      ],
    },
    {
      id: "pricing",
      label: "Pricing",
      items: [
        {
          q: "How much does it cost to work with Rathermore?",
          a: "Our pricing varies based on the scope and complexity of the project. We offer customized quotes to ensure you get the best value.",
        },
        {
          q: "Do you offer fixed price packages?",
          a: "Yes for clearly scoped projects. Larger or evolving work is usually milestone-based so scope stays honest as we learn.",
        },
        {
          q: "Do you offer monthly retainers?",
          a: "Yes. Retainers cover ongoing creative, content, media, and optimization once the foundation is in place.",
        },
        {
          q: "Are there any additional costs?",
          a: "Media spend, stock, and third-party tools are billed separately and always approved with you first. No surprise fees.",
        },
        {
          q: "How are payments structured?",
          a: "Typically a deposit to start, then milestones or monthly invoices. We’ll confirm the schedule in your proposal.",
        },
      ],
    },
    {
      id: "process",
      label: "Process",
      items: [
        {
          q: "What does your creative process look like?",
          a: "Our process starts with research and discovery, followed by strategy, design, and development, culminating in a launch and review.",
        },
        {
          q: "How long does a project take?",
          a: "Most projects run 2–8 weeks depending on scope. We’ll give you a clear timeline before kickoff.",
        },
        {
          q: "Will I be involved throughout the process?",
          a: "Yes. You’ll have structured check-ins and review points so feedback lands early — not at the last minute.",
        },
        {
          q: "Where do I feedback on work?",
          a: "We collect feedback in shared Figma, Notion, or Loom threads so decisions stay documented and easy to follow.",
        },
        {
          q: "Can you provide ongoing support?",
          a: "Yes. After launch we can stay on for retainers covering iteration, creative refreshes, and performance support.",
        },
      ],
    },
  ],
} as const;
