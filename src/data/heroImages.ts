/**
 * Background art for the shared <PageHero /> on inner pages.
 * Images: generated for Rathermore (Grok Bot image generation, Dec 2026), no text or logos.
 * Files live in public/images/heroes/<key>-{2560,1280}.{webp,avif}; next/image serves
 * responsive AVIF/WebP from the 2560 WebP master.
 */
export type HeroImageKey = "services" | "work" | "about" | "contact" | "career" | "blog" | "legal";

export const heroImages: Record<HeroImageKey, { src: string; blurDataURL: string; alt: string; position: string }> = {
  services: {
    src: "/images/heroes/services-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRlwAAABXRUJQVlA4IFAAAADQAwCdASoYAA4APu1iqU2ppaOiMAgBMB2JZQDE2Glf7gOmqiWa8AAA/v5Kp+7rQ9S5sOzrXAppztx44J0WvQ5N4ZFOAdi7TA2QNQ4bQHUAAA==",
    alt: "A creative studio desk at dusk with screens showing a website layout and a social analytics dashboard",
    position: "62% 50%",
  },
  work: {
    src: "/images/heroes/work-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAADwAwCdASoYAA4APu1iqU2ppaOiMAgBMB2JZQABHxurwQnvWPGt1dAAAP7+bhXKEKQVhfndNaUTlrC4zqInfqrw+EeU2RUC+/wAAA==",
    alt: "A laptop and phone on a dark desk, lit by a warm orange lamp",
    position: "60% 50%",
  },
  about: {
    src: "/images/heroes/about-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAADQAwCdASoYAA4ALrV2u12jqampiYC0SygF+cIddjyZwgclL9kSu8AA/uzeFgqCmf9mK3mfXQpBe+dJtjea33OvHhbUKVBeEC/rvjxQyocGi3M/uMa4NWeRa0TTWZuM6RIAAA==",
    alt: "A creative team reviewing printed layouts around a studio table",
    position: "68% 40%",
  },
  contact: {
    src: "/images/heroes/contact-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRlYAAABXRUJQVlA4IEoAAACwAwCdASoYAA4APu1kqU2ppaQiMAgBMB2JZwAAXBveBkD291a8AAD+9Ckrh96Exrux7XQHS5pGUuMgQNnIpeGtK+UPD3L9NgAAAA==",
    alt: "Two people talking over coffee in a warm studio lounge",
    position: "65% 50%",
  },
  career: {
    src: "/images/heroes/career-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAwBACdASoYAA4APu1iqk2ppaQiMAgBMB2JZQC7ACIHep8+SmyJsNqq2eAA/uBQ/rA4U9nsgHp7ImG1hkiCe0kq5sPU8LQhnoWazAZW7cwUpyy+jHOAz+RZMpldvmxnsIYHI8qJGpXqiPsAAAA=",
    alt: "A young team laughing together at laptops beside a whiteboard of sticky notes",
    position: "70% 45%",
  },
  blog: {
    src: "/images/heroes/blog-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRm4AAABXRUJQVlA4IGIAAAAwBACdASoYAA4APu1iqk2ppaQiMAgBMB2JZQDA3GlhVp4ku+x1ti8legAA/v5J1CaYpZaMnsCUt8iaA+bZ9yyT/vEaT+PHNggeSIi0UBr1VzHZ8u6LtguFWonwghMACiAAAA==",
    alt: "An open sketch notebook, fountain pen and coffee on a dark editorial desk",
    position: "62% 50%",
  },
  legal: {
    src: "/images/heroes/legal-2560.webp",
    blurDataURL:
      "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAACwAwCdASoYAA4APu1iqU2ppaOiMAgBMB2JYgDLLGlgPd0QzEtJmAD+/kq+9TglchDtge3aEOBYFCgnO2Xaz1AZLhNE0BzHd+vSIFULnC8hgAAA",
    alt: "Abstract dark fabric folds with a soft orange glow",
    position: "50% 50%",
  },
};
