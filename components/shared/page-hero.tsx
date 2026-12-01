import { Skeleton } from "@/components/ui/skeleton";

const heroClass = "rounded-3xl bg-muted px-6 py-14 sm:px-12";
const titleClass =
  "mt-2 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl";

export function PageHero({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}) {
  return (
    <section className={heroClass}>
      <p className="text-sm font-medium text-primary">{eyebrow}</p>
      <h1 className={titleClass}>{title}</h1>
    </section>
  );
}

export function PageHeroSkeleton() {
  return (
    <div className={heroClass}>
      <Skeleton className="h-4 w-36" />
      <Skeleton className="mt-4 h-10 w-2/3 sm:h-12" />
    </div>
  );
}
