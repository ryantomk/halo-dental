"use client";

import ShareButton from "@/components/ui/ShareButton";
import CopyButton from "@/components/ui/CopyButton";

interface BlogArticleActionsProps {
  title: string;
  locale: string;
}

export default function BlogArticleActions({ title, locale }: BlogArticleActionsProps) {
  const isMl = locale === "ml";
  const currentUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <ShareButton
        title={title}
        label={isMl ? "പങ്കിടുക" : "Share"}
        copiedLabel={isMl ? "ലിങ്ക് കോപ്പി ചെയ്തു!" : "Link copied!"}
      />
      {currentUrl && (
        <CopyButton
          value={currentUrl}
          label={isMl ? "ലിങ്ക് കോപ്പി" : "Copy link"}
          copiedLabel={isMl ? "കോപ്പി ചെയ്തു!" : "Copied!"}
          toastTitle={isMl ? "ആർട്ടിക്കിൾ ലിങ്ക് കോപ്പി ചെയ്തു" : "Article link copied"}
        />
      )}
    </div>
  );
}
