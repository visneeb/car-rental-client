"use client";

import { createContext, useContext } from "react";
import type { PublicUser } from "@/lib/api";

/** Who is visiting a public page. `user` is null for a guest and undefined until known. */
export const SessionContext = createContext<{
  user: PublicUser | null | undefined;
  setUser: (user: PublicUser) => void;
  error: string | null;
  retry: () => void;
} | null>(null);

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx)
    throw new Error("useSession must be used inside the (public) layout");
  return ctx;
}
