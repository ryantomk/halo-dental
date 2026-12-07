"use client";

import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface SplitTextProps {
  text: string;
  mode?: "words" | "chars";
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Word-by-word or grapheme-safe character-by-character animated text reveal.
 * Automatically falls back to word mode when non-ASCII scripts (like Malayalam)
 * are detected so ligatures and vowel signs are never broken.
 */
export default function SplitText({
  text,
  mode = "words",
  className,
  delay = 0,
  stagger = 45,
  immediate = false,
}: SplitTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const el = ref.current;
    if (!el) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  // Preserve Malayalam and other Indic scripts intact at word boundaries
  const hasNonLatin = /[^\u0000-\u024F]/.test(text);
  const effectiveMode = hasNonLatin ? "words" : mode;
  const tokens = effectiveMode === "chars" ? Array.from(text) : text.split(/(\s+)/);

  let animIndex = 0;

  return (
    <span ref={ref} className={cn("inline", className)}>
      {tokens.map((token, idx) => {
        if (/^\s+$/.test(token)) {
          return <React.Fragment key={idx}>{token}</React.Fragment>;
        }
        const currentDelay = delay + animIndex * stagger;
        animIndex += 1;

        return (
          <span
            key={idx}
            className="inline-block overflow-hidden align-bottom"
          >
            <span
              style={{
                transitionDuration: "580ms",
                transitionDelay: `${currentDelay}ms`,
                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className={cn(
                "inline-block transition-[opacity,transform]",
                visible ? "translate-y-0 opacity-100" : "translate-y-[110%] opacity-0"
              )}
            >
              {token === " " ? "\u00A0" : token}
            </span>
          </span>
        );
      })}
    </span>
  );
}
