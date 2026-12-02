"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "./Icons";

export type AccordionItem = { q: string; a: string };

/**
 * added — to verify against Figma prototype.
 * Open state matches the homepage render: #FF4C39 card, white minus button.
 * Closed rows are white with a black plus. Page 3 FAQ / Expanded is 1000×143.
 */
export function Accordion({
  items,
  openIndex,
  onToggle,
}: {
  items: AccordionItem[];
  openIndex: number | null;
  onToggle: (index: number) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <motion.div
            key={item.q}
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }}
            className={`overflow-hidden rounded-faq ${open ? "bg-cta text-white shadow-[0_12px_28px_rgba(255,76,57,0.22)]" : "bg-white text-ink"}`}
          >
            <button
              type="button"
              className={`flex w-full items-center justify-between gap-5 px-5 text-left md:px-7 ${open ? "pt-4 pb-1" : "py-4"}`}
              aria-expanded={open}
              onClick={() => onToggle(index)}
            >
              <span className="font-manrope text-[15px] font-semibold leading-6 md:text-[17px]">
                {item.q}
              </span>
              <Plus open={open} />
            </button>
            <AnimatePresence initial={false}>
              {open && item.a ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-5 pb-4 font-manrope text-[13px] font-medium leading-5 text-white/90 md:px-7 md:text-[14px] md:leading-[21px]">
                    {item.a}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
}
