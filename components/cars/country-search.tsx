"use client";

import { MapPin } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SearchInput } from "@/components/shared/search-input";
import { ROUTES } from "@/config/routes";
import type { Destination } from "@/lib/api";

/** Type a country or city; matches are suggested, and Enter opens the first. */
export function CountrySearch({ countries }: { countries: Destination[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const text = query.trim().toLowerCase();
  const places = countries.flatMap((c) => [
    {
      name: c.name,
      detail: c.currencyCode,
      href: ROUTES.destination(c.code),
      code: c.code.toLowerCase(),
    },
    ...c.cities.map((city) => ({
      name: city,
      detail: c.name,
      href: ROUTES.destination(c.code, city),
      code: undefined,
    })),
  ]);
  const startsWith = (name: string) =>
    Number(name.toLowerCase().startsWith(text));
  const matches = text
    ? places
        .filter((p) => p.name.toLowerCase().includes(text) || p.code === text)
        // Names that start with what was typed come first.
        .sort((a, b) => startsWith(b.name) - startsWith(a.name))
    : [];

  return (
    <form
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        if (matches[0]) router.push(matches[0].href);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") setQuery("");
      }}
    >
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Search a country or city"
      />
      <div aria-live="polite">
        {text && (
          <div className="absolute inset-x-0 top-full z-10 mt-1 rounded-md border bg-background p-1 shadow-md">
            {matches.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">
                No destination matches “{query.trim()}”.
              </p>
            ) : (
              <ul aria-label="Suggestions" className="max-h-64 overflow-y-auto">
                {matches.map((p) => (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      className="flex items-center gap-2 rounded px-3 py-2 text-sm outline-none hover:bg-accent focus-visible:bg-accent"
                    >
                      <MapPin className="size-4 text-primary" aria-hidden />
                      {p.name}
                      <span className="ml-auto text-muted-foreground">
                        {p.detail}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
