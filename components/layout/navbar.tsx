"use client";

import { CarFront, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ROUTES } from "@/config/routes";
import { auth } from "@/lib/api";
import { homeFor, isActiveLink, linksForRoles } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { useUser } from "@/providers/user-context";
import { ThemeToggle } from "./theme-toggle";

export function Navbar() {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const links = linksForRoles(user.roles);

  async function signOut() {
    // Leave even if the request fails: the local token is cleared either way.
    await auth.logout().catch(() => {});
    router.replace(ROUTES.login);
  }

  return (
    <NavbarShell logoHref={homeFor(user)}>
      <nav
        aria-label="Main"
        className="flex min-w-0 flex-1 gap-1 overflow-x-auto"
      >
        {links.map(({ href, label }) => {
          const active = isActiveLink(href, pathname);
          return (
            <Button
              key={href}
              asChild
              variant="ghost"
              size="sm"
              className={cn(
                "rounded-full",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground",
              )}
            >
              <Link href={href} aria-current={active ? "page" : undefined}>
                {label}
              </Link>
            </Button>
          );
        })}
      </nav>

      <ThemeToggle />
      <span className="hidden text-sm text-muted-foreground sm:inline">
        {user.email}
      </span>
      <Button
        variant="outline"
        size="sm"
        onClick={signOut}
        className="rounded-full"
      >
        <LogOut aria-hidden />
        Sign out
      </Button>
    </NavbarShell>
  );
}

/** Same bar while the user loads: real logo, placeholder links and button. */
export function NavbarSkeleton() {
  return (
    <NavbarShell logoHref={ROUTES.home}>
      <div className="flex min-w-0 flex-1 gap-2">
        {["w-16", "w-24", "w-14"].map((width) => (
          <Skeleton key={width} className={cn("h-8 rounded-full", width)} />
        ))}
      </div>
      <ThemeToggle />
      <Skeleton className="hidden h-4 w-40 sm:block" />
      <Skeleton className="h-8 w-24 rounded-full" />
    </NavbarShell>
  );
}

/** The bar's frame and logo, shared by the navbar and its skeleton. */
function NavbarShell({
  logoHref,
  children,
}: {
  logoHref: string;
  children: ReactNode;
}) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link
          href={logoHref}
          className="flex shrink-0 items-center gap-2 rounded-md text-lg font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <CarFront className="size-6 text-primary" aria-hidden />
          <span className="hidden sm:inline">Car Rental</span>
        </Link>
        {children}
      </div>
    </header>
  );
}
