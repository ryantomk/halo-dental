"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Calendar, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import BlogCard from "./BlogCard";
import Reveal from "@/components/ui/Reveal";

export interface BlogListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  coverImageUrl: string | null;
  dateLabel: string;
}

interface BlogCatalogClientProps {
  posts: BlogListItem[];
  locale: string;
  prefix: string;
}

export default function BlogCatalogClient({ posts, locale, prefix }: BlogCatalogClientProps) {
  const isMl = locale === "ml";
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(posts.map((p) => p.category).filter(Boolean)));
    return ["all", ...unique];
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (selectedCategory !== "all" && post.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        (post.excerpt || "").toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [posts, query, selectedCategory]);

  if (posts.length === 0) {
    return (
      <Reveal variant="fade-up" className="py-12 text-center">
        <div className="mx-auto max-w-md rounded-2xl border border-brand-charcoal/10 bg-white p-8 shadow-sm">
          <BookOpen className="mx-auto mb-4 h-10 w-10 text-brand-gold" aria-hidden="true" />
          <h2 className="font-display text-xl font-semibold text-brand-charcoal">
            {isMl ? "ലേഖനങ്ങൾ ഉടൻ ലഭ്യമാകും" : "Articles In Editorial Review"}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-brand-charcoal/70">
            {isMl
              ? "പുതിയ ദന്താരോഗ്യ ലേഖനങ്ങൾ ഉടൻ പ്രസിദ്ധീകരിക്കുന്നതാണ്. സംശയങ്ങൾക്ക് ക്ലിനിക്കിൽ ബന്ധപ്പെടാം."
              : "Dr. Haseeb and the editorial team publish regular patient guides. Check back shortly or book an in-person consultation."}
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href={`${prefix}/booking`}
              className="btn-shimmer inline-flex items-center gap-2 rounded-md bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-charcoal transition-colors hover:bg-brand-gold/90"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {isMl ? "അപ്പോയിന്റ്മെന്റ് ബുക്ക് ചെയ്യുക" : "Book Consultation"}
            </Link>
          </div>
        </div>
      </Reveal>
    );
  }

  return (
    <div>
      {/* Search & Category Filter */}
      <div className="mb-10 flex flex-col gap-4 rounded-2xl border border-brand-charcoal/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-charcoal/45"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isMl ? "ലേഖനങ്ങൾ തിരയുക..." : "Search articles & guides..."}
            aria-label={isMl ? "ലേഖനങ്ങൾ തിരയുക" : "Search articles"}
            className="w-full rounded-xl border border-brand-charcoal/15 bg-brand-linen/40 py-2 pl-10 pr-8 text-sm text-brand-charcoal placeholder:text-brand-charcoal/45 focus:border-brand-gold focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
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

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={isMl ? "വിഭാഗങ്ങൾ" : "Article categories"}>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
                    active
                      ? "bg-brand-midnight text-white"
                      : "border border-brand-charcoal/10 bg-brand-linen/70 text-brand-charcoal/75 hover:border-brand-gold/50"
                  )}
                >
                  {cat === "all" ? (isMl ? "എല്ലാം" : "All") : cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-brand-charcoal/10 bg-white p-10 text-center">
          <p className="text-sm font-medium text-brand-charcoal">
            {isMl ? "നിങ്ങൾ തിരഞ്ഞ ലേഖനങ്ങൾ കണ്ടെത്തിയില്ല." : "No matching articles found."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post, idx) => (
            <Reveal key={post.id} variant="fade-up" delay={Math.min(idx * 55, 250)} className="h-full">
              <BlogCard
                slug={post.slug}
                title={post.title}
                excerpt={post.excerpt}
                category={post.category}
                coverImageUrl={post.coverImageUrl}
                dateLabel={post.dateLabel}
                href={`${prefix}/blog/${post.slug}`}
                readMoreLabel={isMl ? "വായിക്കുക" : "Read guide"}
              />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
