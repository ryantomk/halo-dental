"use client";

import { useEffect, useState } from "react";

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const ratio = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      setProgress(ratio);
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      data-print-hide="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-transparent"
    >
      <div
        className="h-full bg-brand-gold transition-[width] duration-75 ease-out shadow-[0_0_8px_rgba(201,169,110,0.65)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
