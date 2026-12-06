"use client";

import axios from "axios";
import { CircleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { Navbar, NavbarSkeleton } from "@/components/layout/navbar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { IconCardSectionSkeleton } from "@/components/shared/icon-card-section";
import { PageHeroSkeleton } from "@/components/shared/page-hero";
import { ROUTES } from "@/config/routes";
import { errorMessage, users, type PublicUser } from "@/lib/api";
import { UserContext } from "@/providers/user-context";

// The refresh cookie is scoped to the API's /auth path, so the Next server can't see it;
// the session check has to run in the browser. getMe() refreshes the token itself on 401.
export default function ProtectedLayout({ children }: LayoutProps<"/">) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    users
      .getMe()
      .then(setUser)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          // Full load so an expired session's cached pages can't show to the next account.
          window.location.replace(ROUTES.login);
        } else {
          setError(errorMessage(err));
        }
      });
  }, [attempt]);

  if (error)
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Alert variant="destructive" className="max-w-md">
          <CircleAlert aria-hidden />
          <AlertDescription className="flex items-center justify-between gap-4">
            {error}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setError(null);
                setAttempt((a) => a + 1);
              }}
            >
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );

  // Page-shaped placeholder so the real page doesn't jump in when the user arrives.
  if (!user)
    return (
      <div role="status" aria-label="Loading your account">
        <NavbarSkeleton />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <PageHeroSkeleton />
          <IconCardSectionSkeleton />
        </div>
      </div>
    );

  return (
    <UserContext value={{ user, setUser }}>
      <Navbar user={user} />
      {children}
    </UserContext>
  );
}
