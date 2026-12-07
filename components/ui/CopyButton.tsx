"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "./Toast";

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  toastTitle?: string;
  className?: string;
  size?: "sm" | "md";
}

export default function CopyButton({
  value,
  label = "Copy",
  copiedLabel = "Copied!",
  toastTitle,
  className,
  size = "sm",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  const handleCopy = async () => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        // Fallback for restricted contexts
        const textarea = document.createElement("textarea");
        textarea.value = value;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) throw new Error("Copy failed");
      }

      setCopied(true);
      showToast({
        title: toastTitle || copiedLabel,
        description: value,
        variant: "success",
        duration: 2400,
      });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast({
        title: "Copy unavailable",
        description: "Please copy the text manually.",
        variant: "error",
        duration: 3000,
      });
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`${label}: ${value}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border font-medium transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-2 text-sm",
        copied
          ? "border-status-confirmed/40 bg-status-confirmed/10 text-status-confirmed"
          : "border-brand-charcoal/15 bg-white text-brand-charcoal/80 hover:border-brand-gold hover:bg-brand-linen hover:text-brand-charcoal",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-brand-gold" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
