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
    <div className="flex flex-col gap-3">
      {items.map((item, index) => {
        const open = openIndex === index;
        return (
          <div
            key={item.q}
            className={`overflow-hidden rounded-faq ${open ? "bg-cta text-white" : "bg-white text-ink"}`}
          >
            <button
              type="button"
              className={`flex w-full items-center justify-between gap-6 px-6 text-left md:px-8 ${open ? "pt-5 pb-1" : "py-5"}`}
              aria-expanded={open}
              onClick={() => onToggle(index)}
            >
              <span className="font-manrope text-[16px] font-semibold leading-6 md:text-[18px]">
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
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  <p className="px-6 pb-6 font-manrope text-[14px] font-medium leading-6 text-white/90 md:px-8 md:text-[15px] md:leading-[22px]">
                    {item.a}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
