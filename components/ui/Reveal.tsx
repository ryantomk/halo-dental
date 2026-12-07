"use client";

import React, { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RevealVariant =
  | "fade-up"
  | "fade-down"
  | "fade-in"
  | "slide-left"
  | "slide-right"
  | "scale-in";

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  threshold?: number;
}

const HIDDEN_TRANSFORMS: Record<RevealVariant, string> = {
  "fade-up": "opacity-0 translate-y-6",
  "fade-down": "opacity-0 -translate-y-5",
  "fade-in": "opacity-0",
  "slide-left": "opacity-0 -translate-x-7",
  "slide-right": "opacity-0 translate-x-7",
  "scale-in": "opacity-0 scale-95",
};

export default function Reveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration = 650,
  className,
  as = "div",
  threshold = 0.12,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Immediately show if user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold, rootMargin: "0px 0px -32px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  const Component = as as React.ElementType;

  return (
    <Component
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
      }}
      className={cn(
        "transition-[opacity,transform] will-change-[opacity,transform]",
        visible ? "opacity-100 translate-x-0 translate-y-0 scale-100" : HIDDEN_TRANSFORMS[variant],
        className
      )}
    >
      {children}
    </Component>
  );
}
