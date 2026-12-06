"use client";

import { createContext, useContext } from "react";
import type { PublicUser } from "@/lib/api";

export const UserContext = createContext<{
  user: PublicUser;
  setUser: (user: PublicUser) => void;
} | null>(null);

function useUserContext() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside the (app) layout");
  return ctx;
}

/** The signed-in user. Only valid inside the (app) layout, which loads it first. */
export const useUser = () => useUserContext().user;

/** Replaces the signed-in user everywhere, e.g. after a profile update. */
export const useSetUser = () => useUserContext().setUser;
