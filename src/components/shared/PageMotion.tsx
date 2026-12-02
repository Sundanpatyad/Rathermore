"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ScrollProgressRule } from "@/components/shared/KineticAnimations";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Site-wide page enter fade + top scroll progress rule.
 * Keeps route changes feeling intentional without heavy transitions.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();

  return (
    <>
      <ScrollProgressRule />
      <AnimatePresence initial={false}>
        <motion.div
          key={pathname}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
          style={{ minHeight: "100%" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
