"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { UserBookings } from "@/components/users/user-bookings";
import { UserLog } from "@/components/users/user-log";

const VIEWS = [
  { value: "bookings", label: "Bookings" },
  { value: "account", label: "Changes to this account" },
  { value: "actions", label: "Actions by this user" },
] as const;

/** A user's bookings and audit entries, one view at a time. */
export function UserActivity({ userId }: { userId: string }) {
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("bookings");

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {VIEWS.map((v) => (
          <Button
            key={v.value}
            variant={view === v.value ? "default" : "outline"}
            aria-pressed={view === v.value}
            onClick={() => setView(v.value)}
          >
            {v.label}
          </Button>
        ))}
      </div>
      {view === "bookings" ? (
        <UserBookings userId={userId} />
      ) : (
        <UserLog key={view} userId={userId} view={view} />
      )}
    </>
  );
}
