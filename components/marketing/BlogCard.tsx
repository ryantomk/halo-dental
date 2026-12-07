import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, User } from "lucide-react";

export interface BlogCardProps {
  slug: string;
  title: string;
  excerpt: string | null;
  category: string;
  coverImageUrl: string | null;
  dateLabel: string;
  href: string;
  readMoreLabel: string;
  authorName?: string;
}

export default function BlogCard({
  title,
  excerpt,
  category,
  coverImageUrl,
  dateLabel,
  href,
  readMoreLabel,
  authorName = "Dr. Haseeb",
}: BlogCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-brand-charcoal/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/45 hover:shadow-xl">
      {coverImageUrl && (
        <Link href={href} className="relative block aspect-[16/9] w-full overflow-hidden bg-brand-charcoal/10">
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex items-center justify-between text-xs text-brand-charcoal/60">
          <span className="rounded-full bg-brand-linen px-2.5 py-0.5 font-medium text-brand-gold">
            {category}
          </span>
          {dateLabel && (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {dateLabel}
            </span>
          )}
        </div>

        <h2 className="font-display text-xl font-semibold text-brand-charcoal transition-colors group-hover:text-brand-gold">
          <Link href={href} className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded">
            {title}
          </Link>
        </h2>

        {excerpt && (
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-brand-charcoal/70">
            {excerpt}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-brand-charcoal/10 pt-4">
          <div className="flex items-center gap-2 text-xs font-medium text-brand-charcoal/80">
            <User className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
            <span>{authorName}</span>
          </div>

          <Link
            href={href}
            className="link-underline-gold inline-flex items-center gap-1 text-xs font-semibold text-brand-gold transition-colors hover:text-brand-charcoal"
          >
            {readMoreLabel}
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
