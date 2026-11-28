"use client";

import * as React from "react";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/format";

export function ProductImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = React.useState<string | null>(null);
  const hasError = !src || failedSrc === src;

  if (hasError) {
    return (
      <div
        aria-label={alt}
        className={cn(
          "flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-orange-50 via-amber-50 to-sky-50 p-3 text-center text-[#EA580C]",
          className
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-xs">
          <UtensilsCrossed className="h-5 w-5" />
        </div>
        <span className="line-clamp-2 text-[10px] font-medium text-slate-600">
          {alt}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
