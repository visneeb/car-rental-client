"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { homeFor } from "@/lib/navigation";
import { useUser } from "@/providers/user-context";

/** Placeholder for a page whose API isn't built yet, so its nav link isn't a dead end. */
export function ComingSoon({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
}) {
  const user = useUser();

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-16">
      <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card px-6 py-12 text-center sm:px-12">
        <span className="flex size-14 items-center justify-center rounded-xl bg-accent text-primary">
          <Icon className="size-7" aria-hidden />
        </span>
        <Badge variant="outline" className="border-primary/40 text-primary">
          Coming soon
        </Badge>
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
        <Button asChild className="mt-2 rounded-full">
          <Link href={homeFor(user)}>Back to home</Link>
        </Button>
      </div>
    </main>
  );
}
