"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import FAQAccordion from "./FAQAccordion";
import Reveal from "@/components/ui/Reveal";

export interface FaqCategoryGroup {
  category: string;
  items: { question: string; answer: string }[];
}

interface FaqDirectoryClientProps {
  groups: FaqCategoryGroup[];
  locale: string;
}

export default function FaqDirectoryClient({ groups, locale }: FaqDirectoryClientProps) {
  const isMl = locale === "ml";
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => activeCategory === "all" || g.category === activeCategory)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter(
              (item) =>
                item.question.toLowerCase().includes(q) ||
                item.answer.toLowerCase().includes(q)
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, query, activeCategory]);

  return (
    <div className="space-y-10">
      {/* Search & Category Tabs */}
      <div className="rounded-2xl border border-brand-charcoal/10 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isMl
                  ? "ചോദ്യങ്ങൾ തിരയുക (ഉദാ: റൂട്ട് കനാൽ, അലൈനർ, സമയം)..."
                  : "Search questions (e.g. root canal, aligners, sterilization)..."
              }
              aria-label={isMl ? "ചോദ്യങ്ങൾ തിരയുക" : "Search FAQs"}
              className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-linen/40 py-2.5 pl-10 pr-9 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-charcoal/45 hover:text-brand-charcoal"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isMl ? "വിഭാഗങ്ങൾ" : "FAQ categories"}>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              onClick={() => setActiveCategory("all")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                activeCategory === "all"
                  ? "bg-brand-midnight text-white"
                  : "border border-brand-charcoal/10 bg-brand-linen text-brand-charcoal/75 hover:border-brand-gold/50"
              )}
            >
              {isMl ? "എല്ലാം" : "All"}
            </button>
            {groups.map((g) => {
              const active = activeCategory === g.category;
              return (
                <button
                  key={g.category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(g.category)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    active
                      ? "bg-brand-midnight text-white"
                      : "border border-brand-charcoal/10 bg-brand-linen text-brand-charcoal/75 hover:border-brand-gold/50"
                  )}
                >
                  {g.category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Accordion Groups */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-brand-charcoal/10 bg-white p-10 text-center">
          <p className="text-sm font-medium text-brand-charcoal">
            {isMl ? "നിങ്ങൾ തിരഞ്ഞ ചോദ്യങ്ങൾ കണ്ടെത്തിയില്ല." : "No matching questions found."}
          </p>
        </div>
      ) : (
        filteredGroups.map((group) => (
          <Reveal key={group.category} variant="fade-up">
            <h2 className="mb-6 border-b border-brand-charcoal/10 pb-3 font-display text-2xl font-semibold text-brand-charcoal">
              {group.category}
            </h2>
            <FAQAccordion items={group.items} defaultOpenIndex={0} />
          </Reveal>
        ))
      )}
    </div>
  );
}
