"use client";

import { useState, useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqAccordionItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FaqAccordionItem[];
  defaultOpenIndex?: number | null;
  className?: string;
}

export default function FAQAccordion({
  items,
  defaultOpenIndex = 0,
  className,
}: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
  const baseId = useId();

  if (!items || items.length === 0) return null;

  return (
    <div
      className={cn(
        "divide-y divide-brand-charcoal/10 overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-white shadow-sm",
        className
      )}
    >
      {items.map((faq, index) => {
        const isOpen = openIndex === index;
        const buttonId = `${baseId}-btn-${index}`;
        const panelId = `${baseId}-pnl-${index}`;

        return (
          <div
            key={faq.question}
            className={cn(
              "transition-colors duration-200",
              isOpen ? "bg-brand-linen/45" : "hover:bg-brand-linen/25"
            )}
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-gold sm:px-7 sm:py-5"
              >
                <span className="pr-2 text-[15px] font-semibold text-brand-charcoal sm:text-base">
                  {faq.question}
                </span>
                <span
                  className={cn(
                    "flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border transition-colors",
                    isOpen
                      ? "border-brand-gold bg-brand-gold text-brand-charcoal"
                      : "border-brand-charcoal/15 bg-white text-brand-gold"
                  )}
                >
                  <ChevronDown
                    aria-hidden="true"
                    className={cn(
                      "h-4 w-4 transition-transform duration-300",
                      isOpen && "rotate-180"
                    )}
                  />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              aria-labelledby={buttonId}
              role="region"
              className={cn(
                "grid overflow-hidden transition-[grid-template-rows] duration-300 ease-in-out",
                isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
              )}
            >
              <div className="min-h-0">
                <p className="px-5 pb-5 pt-1 text-sm leading-relaxed text-brand-charcoal/75 sm:px-7 sm:text-[15px]">
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
