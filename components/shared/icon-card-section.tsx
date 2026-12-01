import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface IconCardItem {
  title: string;
  blurb: string;
  icon: LucideIcon;
  href?: string;
}

// Shared by the cards and their skeleton, so they always match.
const cardClass = "flex items-start gap-4 rounded-xl border bg-card p-5";
const gridClass = "mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3";

/** A titled section with a responsive grid of icon cards. */
export function IconCardSection({
  id,
  title,
  items,
}: {
  id: string;
  title: string;
  items: IconCardItem[];
}) {
  return (
    <section aria-labelledby={id} className="mt-14">
      <h2 id={id} className="text-2xl font-semibold tracking-tight">
        {title}
      </h2>
      <ul className={gridClass}>
        {items.map(({ title, blurb, icon: Icon, href }) => {
          const content = (
            <>
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{blurb}</p>
              </div>
            </>
          );
          return (
            <li key={href ?? title}>
              {href ? (
                <Link
                  href={href}
                  className={cn(
                    cardClass,
                    "h-full outline-none transition-colors hover:bg-accent/50 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  )}
                >
                  {content}
                </Link>
              ) : (
                <div className={cn(cardClass, "h-full")}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Same grid as IconCardSection with placeholder cards. */
export function IconCardSectionSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mt-14">
      <Skeleton className="h-7 w-56" />
      <div className={gridClass}>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className={cardClass}>
            <Skeleton className="size-12 shrink-0 rounded-xl" />
            <div className="flex-1 space-y-2 pt-1">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
