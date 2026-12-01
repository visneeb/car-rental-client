"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { users } from "@/lib/api";
import { homeFor } from "@/lib/navigation";

/* Sends an already signed-in visitor from the login/register pages to their home. */
export function RedirectIfSignedIn() {
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    users
      .getMe()
      .then((user) => {
        if (!cancelled) router.replace(homeFor(user));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [router]);

  return null;
}
