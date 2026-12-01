"use client";

import { motion } from "framer-motion";
import { ticker } from "@/data/site";
import { Diamond } from "@/components/ui/Icons";

/** added — to verify against Figma prototype. The render shows a repeating service strip; motion was not exported. */
export function Ticker() {
  const row = [...ticker, ...ticker, ...ticker, ...ticker];
  return (
    <div className="overflow-hidden border-y border-ink/5 bg-cream py-5">
      <motion.div
        className="flex w-max items-center gap-8 pr-8"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        {row.map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-8">
            <Diamond className="h-3.5 w-3.5" />
            <span className="text-[15px] font-semibold uppercase tracking-[0.04em] md:text-[18px]">
              {item}
            </span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
