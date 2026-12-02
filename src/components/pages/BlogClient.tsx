"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { blogArticles } from "@/data/pages";
import { PageShell } from "@/components/shared/PageShell";
import {
  MagneticTiltCard,
  MaskReveal,
  ScrollProgressRule,
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

const BLOG_FILTERS = ["All", "Brand Strategy", "Performance", "Design Systems"] as const;

export function BlogClient() {
  const [filter, setFilter] = useState<(typeof BLOG_FILTERS)[number]>("All");
  const posts =
    filter === "All" ? blogArticles : blogArticles.filter((a) => a.category === filter);

  return (
    <PageShell>
      <ScrollProgressRule />

      <section className="wrap pb-10 pt-12 md:pt-20">
        <Reveal>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
            Journal &amp; Insights
          </p>
        </Reveal>
        <MaskReveal className="mt-3">
          <h1 className="max-w-[820px] text-[44px] font-bold leading-[1.03] tracking-[-0.03em] sm:text-[62px] lg:text-[74px]">
            Sharp thinking on brand, motion, and scale.
          </h1>
        </MaskReveal>

        <div className="mt-10 flex flex-wrap gap-2">
          {BLOG_FILTERS.map((cat) => {
            const on = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative h-10 rounded-pill px-4 text-[14px] font-semibold transition-colors ${on ? "text-white" : "bg-white text-ink hover:bg-[#EAE0CF]"
                  }`}
              >
                {on ? (
                  <motion.span
                    layoutId="blog-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-pill bg-ink"
                  />
                ) : null}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="wrap pb-20">
        <motion.div layout className="grid gap-6 md:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {posts.map((post) => (
              <motion.article
                layout
                key={post.slug}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
              >
                <Link href={`/blog/${post.slug}`} className="block h-full">
                  <MagneticTiltCard
                    maxTilt={5}
                    className="flex h-full flex-col justify-between rounded-[24px] bg-white p-5 transition-shadow hover:shadow-xl"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[16px]">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                          sizes="400px"
                        />
                      </div>
                      <div className="mt-4 flex items-center justify-between text-[12px] font-semibold text-muted">
                        <span className="text-brand">{post.category}</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h2 className="mt-2 text-[22px] font-bold leading-snug tracking-[-0.01em]">
                        {post.title}
                      </h2>
                      <p className="mt-2 text-[14px] font-medium leading-6 text-ash">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-4">
                      <div className="flex items-center gap-2.5">
                        <Image
                          src={post.author.avatar}
                          alt={post.author.name}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                        <span className="text-[13px] font-semibold">{post.author.name}</span>
                      </div>
                      <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-ink transition-colors group-hover:bg-brand group-hover:text-white">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                  </MagneticTiltCard>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </PageShell>
  );
}
