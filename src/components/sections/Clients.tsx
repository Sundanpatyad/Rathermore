"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { clients } from "@/data/home";
import { Reveal } from "@/components/ui/Reveal";

/** added — to verify against Figma prototype. Logos repeat as a marquee, matching the overflowing row in the render. */
export function Clients() {
  const logos = Array.from({ length: 10 });
  return (
    <section className="bg-cream pb-8 pt-4 md:pb-24 md:pt-6">
      <Reveal>
        <div className="wrap flex items-start justify-between gap-4 md:items-end">
          <h2 className="text-[28px] font-bold leading-[1.05] md:text-[56px] md:leading-[60px]">
            {clients.title}
          </h2>
          <div className="max-w-[150px] text-right text-[11px] leading-4 text-muted md:max-w-[360px] md:text-[15px] md:leading-6">
            <p>{clients.body}</p>
            <p>{clients.meta}</p>
          </div>
        </div>
      </Reveal>
      <div className="mt-8 overflow-hidden">
        <motion.div
          className="flex w-max gap-4 px-4"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 36, ease: "linear", repeat: Infinity }}
        >
          {[...logos, ...logos].map((_, index) => (
            <div
              key={index}
              className="grid h-[112px] w-[230px] shrink-0 place-items-center rounded-[20px] bg-white px-6 shadow-[0_1px_0_rgba(10,10,10,0.04)]"
            >
              <Image
                src={clients.logo}
                alt={clients.logoAlt}
                width={180}
                height={48}
                className="h-10 w-auto object-contain"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
