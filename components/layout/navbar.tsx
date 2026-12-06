"use client";

import { CarFront, LogOut, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { GUEST_LINKS, type NavLink } from "@/config/navigation";
import { ROUTES } from "@/config/routes";
import { auth, type PublicUser } from "@/lib/api";
import { isActiveLink, linksForRoles } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

/** `user` is null for a guest on a public page. */
export function Navbar({ user }: { user: PublicUser | null }) {
  const pathname = usePathname();
  const links = user ? linksForRoles(user.roles) : GUEST_LINKS;

  async function signOut() {
    // Leave even if the request fails: the local token is cleared either way.
    await auth.logout().catch(() => {});
    // Full load, not router.replace: cacheComponents keeps left pages' state for the next account.
    window.location.replace(ROUTES.login);
  }

  return (
    <NavbarShell logoHref={ROUTES.home}>
      {/* md and up: links inline in the bar */}
      <NavLinks
        links={links}
        pathname={pathname}
        className="hidden min-w-0 flex-1 gap-1 md:flex"
      />
      <div className="flex-1 md:hidden" />

      <ThemeToggle />
      {user ? (
        <>
          <span className="hidden text-sm text-muted-foreground lg:inline">
            {user.email}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={signOut}
            className="hidden rounded-full md:inline-flex"
          >
            <LogOut aria-hidden />
            Sign out
          </Button>
        </>
      ) : (
        <GuestActions className="hidden md:flex" />
      )}

      {/* Below md: everything else moves into a slide-in menu */}
      <MobileMenu email={user?.email} onSignOut={signOut}>
        {(close) => (
          <NavLinks
            links={links}
            pathname={pathname}
            onNavigate={close}
            className="flex flex-col gap-1"
            itemClassName="h-10 justify-start px-4 text-base"
          />
        )}
      </MobileMenu>
    </NavbarShell>
  );
}

function GuestActions({ className }: { className: string }) {
  return (
    <div className={cn("gap-2", className)}>
      <Button asChild variant="outline" size="sm" className="rounded-full">
        <Link href={ROUTES.login}>Sign in</Link>
      </Button>
      <Button asChild size="sm" className="rounded-full">
        <Link href={ROUTES.register}>Create account</Link>
      </Button>
    </div>
  );
}

/** The role's links; the desktop bar and the mobile menu lay them out differently. */
function NavLinks({
  links,
  pathname,
  className,
  itemClassName,
  onNavigate,
}: {
  links: NavLink[];
  pathname: string;
  className?: string;
  itemClassName?: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main" className={className}>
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
              itemClassName,
            )}
          >
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
            >
              {label}
            </Link>
          </Button>
        );
      })}
    </nav>
  );
}

/** Hamburger button + side panel, shown only below the md breakpoint. */
function MobileMenu({
  email,
  onSignOut,
  children,
}: {
  /** Absent for a guest. */
  email?: string;
  onSignOut: () => void;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          className="rounded-full md:hidden"
        >
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-72 gap-0">
        <SheetHeader className="border-b">
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription className="truncate">
            {email ?? "Not signed in"}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-3">
          {children(() => setOpen(false))}
        </div>
        <div className="border-t p-4">
          {email ? (
            <Button
              variant="outline"
              onClick={onSignOut}
              className="w-full rounded-full"
            >
              <LogOut aria-hidden />
              Sign out
            </Button>
          ) : (
            <GuestActions className="flex flex-col" />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

/** Same bar while the user loads: real logo, placeholder links and button. */
export function NavbarSkeleton() {
  return (
    <NavbarShell logoHref={ROUTES.home}>
      <div className="flex min-w-0 flex-1 gap-2">
        {["w-16", "w-24", "w-14"].map((width) => (
          <Skeleton
            key={width}
            className={cn("hidden h-8 rounded-full md:block", width)}
          />
        ))}
      </div>
      <ThemeToggle />
      <Skeleton className="hidden h-4 w-40 lg:block" />
      <Skeleton className="hidden h-8 w-24 rounded-full md:block" />
      <Skeleton className="size-9 rounded-full md:hidden" />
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
