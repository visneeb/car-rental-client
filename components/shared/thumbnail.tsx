"use client";

import { cn } from "cn";
import { ImageOff } from "lucide-react";
import { useState } from "react";

/** Cover image sized by `className`; shows `fallback` when there is no url or the file fails to load. Pass `key={url}` if the url can change. */
export function Thumbnail({
  url,
  alt = "",
  className,
  fallback = (
    <>
      <ImageOff className="size-5" aria-hidden />
      Can&apos;t load photo
    </>
  ),
}: {
  url: string | null;
  alt?: string;
  className: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  if (!url || failed)
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-1 bg-muted px-2 text-center text-xs text-muted-foreground",
          className,
        )}
      >
        {fallback}
      </div>
    );
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
    />
  );
}
