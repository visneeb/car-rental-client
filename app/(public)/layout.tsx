"use client";

import axios from "axios";
import { Suspense, useEffect, useState } from "react";
import { Navbar, NavbarSkeleton } from "@/components/layout/navbar";
import { CurrencyPicker } from "@/components/shared/currency";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage, users, type PublicUser } from "@/lib/api";
import { CurrencyProvider } from "@/providers/currency-context";
import { SessionContext } from "@/providers/session-context";

// Open to everyone. The session is only looked up, so pages can greet and book for signed-in users.
export default function PublicLayout({ children }: LayoutProps<"/">) {
  const [user, setUser] = useState<PublicUser | null>();
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    users
      .getMe()
      .then(setUser)
      .catch((err) => {
        if (axios.isAxiosError(err) && err.response?.status === 401)
          setUser(null);
        else setError(errorMessage(err));
      });
  }, [attempt]);

  const retry = () => {
    setError(null);
    setAttempt((a) => a + 1);
  };

  return (
    <SessionContext value={{ user, setUser, error, retry }}>
      {/* The Suspense boundaries are for hooks that read the URL. */}
      <Suspense fallback={<NavbarSkeleton />}>
        {user === undefined && !error ? (
          <NavbarSkeleton />
        ) : (
          <Navbar user={user ?? null} />
        )}
      </Suspense>
      <CurrencyProvider>
        <CurrencyPicker />
        <Suspense
          fallback={<Skeleton className="mx-auto mt-6 h-64 w-full max-w-6xl" />}
        >
          {children}
        </Suspense>
      </CurrencyProvider>
    </SessionContext>
  );
}
