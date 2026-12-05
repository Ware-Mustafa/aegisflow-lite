"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ShareLinkButtonProps = {
  /** Builds the absolute share URL from the current scenario state. */
  getShareUrl: () => string;
  className?: string;
};

export function ShareLinkButton({
  getShareUrl,
  className,
}: ShareLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={copyShareLink}
      className={cn("gap-1.5 text-muted-foreground", className)}
      aria-live="polite"
    >
      {copied ? (
        <Check className="size-3.5 text-emerald-300" />
      ) : (
        <Link2 className="size-3.5" />
      )}
      {copied ? "Bağlantı kopyalandı" : "Bağlantıyı kopyala"}
    </Button>
  );
}
