"use client";

import { CarFront, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { Thumbnail } from "@/components/shared/thumbnail";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const fallback = <CarFront className="size-10" aria-hidden />;

// Shorter drags are taps or wobbles.
const SWIPE_PX = 40;

/** One large photo with previous/next buttons and a row of thumbnails to jump with. */
export function CarSlideshow({
  images,
  name,
}: {
  images: { url: string; altText: string | null }[];
  /** Describes photos that have no alt text of their own. */
  name: string;
}) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const image = images[index];
  const many = images.length > 1;
  // Wraps around at both ends.
  const move = (by: number) =>
    setIndex((i) => (i + by + images.length) % images.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={`Photos of ${name}`}
      className="space-y-2"
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div
        // touch-pan-y leaves vertical scrolling to the browser and sideways drags to us.
        className="relative touch-pan-y select-none"
        onPointerDown={(e) => {
          swipeStart.current =
            many && e.pointerType !== "mouse"
              ? { x: e.clientX, y: e.clientY }
              : null;
        }}
        onPointerCancel={() => (swipeStart.current = null)}
        onPointerUp={(e) => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          if (
            Math.abs(dx) >= SWIPE_PX &&
            Math.abs(dx) > Math.abs(e.clientY - start.y)
          )
            move(dx < 0 ? 1 : -1); // dragging left brings in the next photo
        }}
      >
        <Thumbnail
          // A new element per photo, so one that failed doesn't hide the next.
          key={image?.url ?? ""}
          url={image?.url ?? null}
          alt={image?.altText ?? name}
          className="aspect-video w-full rounded-xl"
          fallback={fallback}
        />
        {many && (
          <>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Previous photo"
              onClick={() => move(-1)}
              className="absolute top-1/2 left-2 -translate-y-1/2 rounded-full shadow"
            >
              <ChevronLeft aria-hidden />
            </Button>
            <Button
              variant="secondary"
              size="icon"
              aria-label="Next photo"
              onClick={() => move(1)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full shadow"
            >
              <ChevronRight aria-hidden />
            </Button>
            <p
              aria-live="polite"
              className="absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white tabular-nums"
            >
              <span className="sr-only">Photo </span>
              {index + 1} / {images.length}
            </p>
          </>
        )}
      </div>

      {many && (
        // The padding keeps the selection ring from being clipped by the scroll area.
        <ul className="flex gap-2 overflow-x-auto p-1">
          {images.map((thumb, i) => (
            <li key={thumb.url} className="shrink-0">
              <button
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cn(
                  "block cursor-pointer overflow-hidden rounded-lg opacity-60 outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  i === index && "opacity-100 ring-2 ring-primary",
                )}
              >
                <Thumbnail
                  url={thumb.url}
                  className="h-16 w-24"
                  fallback={fallback}
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
