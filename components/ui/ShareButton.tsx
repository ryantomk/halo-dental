"use client";

import React, { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "./Toast";

interface ShareButtonProps {
  title: string;
  text?: string;
  url?: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
}

export default function ShareButton({
  title,
  text,
  url,
  label = "Share",
  copiedLabel = "Link copied!",
  className,
}: ShareButtonProps) {
  const [shared, setShared] = useState(false);
  const { showToast } = useToast();

  const handleShare = async () => {
    const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title,
          text: text || title,
          url: shareUrl,
        });
        return;
      }

      if (navigator?.clipboard?.writeText && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setShared(true);
        showToast({
          title: copiedLabel,
          description: shareUrl,
          variant: "success",
          duration: 2400,
        });
        setTimeout(() => setShared(false), 2200);
        return;
      }
    } catch (err) {
      // Ignore user cancellation on Web Share API
      if ((err as Error)?.name === "AbortError") return;
      showToast({
        title: "Could not share link",
        description: "Please copy the page URL from your browser address bar.",
        variant: "error",
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-brand-charcoal/15 bg-white px-3 py-1.5 text-xs font-medium text-brand-charcoal transition-all hover:border-brand-gold hover:bg-brand-linen active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
        shared && "border-status-confirmed/40 bg-status-confirmed/10 text-status-confirmed",
        className
      )}
    >
      {shared ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Share2 className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
