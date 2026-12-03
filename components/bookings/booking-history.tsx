"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BOOKING_STATUS_LABELS } from "@/config/bookings";
import { ROUTES } from "@/config/routes";
import { bookings, errorMessage, type BookingStatusChange } from "@/lib/api";

/** Collapsed status timeline, fetched each time it is opened. */
export function BookingHistory({
  id,
  timeZone,
}: {
  id: string;
  timeZone: string;
}) {
  const [changes, setChanges] = useState<BookingStatusChange[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  function load() {
    setProblem(null);
    bookings
      .adminHistory(id)
      .then(setChanges)
      .catch((e) => setProblem(errorMessage(e)));
  }

  // The pick-up branch's timezone, like the other times on the card.
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  });

  return (
    <details
      className="text-sm"
      onToggle={(e) => {
        if (e.currentTarget.open) load();
      }}
    >
      <summary className="cursor-pointer text-muted-foreground">
        History
      </summary>
      {problem ? (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <p role="alert" className="text-destructive">
            {problem}
          </p>
          <Button variant="outline" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      ) : !changes ? (
        <p role="status" className="mt-2 text-muted-foreground">
          Loading...
        </p>
      ) : changes.length === 0 ? (
        <p className="mt-2 text-muted-foreground">No history recorded.</p>
      ) : (
        <ol className="mt-2 space-y-3 border-l-2 pl-3">
          {changes.map((c) => (
            <li key={`${c.createdAt}-${c.toStatus}`}>
              <p className="font-medium">
                {c.fromStatus && `${BOOKING_STATUS_LABELS[c.fromStatus]} → `}
                {BOOKING_STATUS_LABELS[c.toStatus]}
              </p>
              <p className="wrap-break-word text-muted-foreground">
                <time dateTime={c.createdAt}>
                  {when.format(new Date(c.createdAt))}
                </time>
                {c.changedBy && (
                  <>
                    {" · "}
                    <Link
                      href={ROUTES.admin.userLog(c.changedBy.id)}
                      className="underline"
                    >
                      {c.changedBy.email}
                    </Link>
                  </>
                )}
              </p>
              {c.reason && <p className="wrap-break-word">{c.reason}</p>}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}
