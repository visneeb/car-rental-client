"use client";

import { useCallback } from "react";
import Link from "next/link";
import { LazyListEnd } from "@/components/shared/lazy-list-end";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import { useLazyList } from "@/hooks/use-lazy-list";
import { auditLogs, type AuditLog } from "@/lib/api";
import { formatDuration } from "@/lib/duration";

const PAGE_SIZE = 20;

const dateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

/** Audit entries about this account ("account") or made by this user ("actions"). */
export function UserLog({
  userId,
  view,
}: {
  userId: string;
  view: "account" | "actions";
}) {
  const fetchPage = useCallback(
    (page: number) =>
      auditLogs.list({
        ...(view === "account"
          ? { entityType: "User", entityId: userId }
          : { actorId: userId }),
        page,
        pageSize: PAGE_SIZE,
      }),
    [userId, view],
  );
  const { items, hasMore, loading, error, loadMore, endRef } =
    useLazyList<AuditLog>(PAGE_SIZE, fetchPage);

  return (
    <>
      {items.map((entry) => (
        <LogEntry key={entry.id} entry={entry} />
      ))}
      <LazyListEnd
        count={items.length}
        hasMore={hasMore}
        loading={loading}
        error={error}
        loadMore={loadMore}
        endRef={endRef}
        empty="Nothing logged yet."
      />
    </>
  );
}

function LogEntry({ entry: e }: { entry: AuditLog }) {
  return (
    <Card className="gap-2 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{e.action}</Badge>
        <span className="font-medium">{e.entityType}</span>
        <time
          dateTime={e.createdAt}
          className="ml-auto text-sm text-muted-foreground"
        >
          {dateTime(e.createdAt)}
        </time>
      </div>
      <p className="text-sm wrap-break-word">
        By{" "}
        {e.actor ? (
          <Link href={ROUTES.admin.userLog(e.actor.id)} className="underline">
            {e.actor.email}
          </Link>
        ) : (
          "unknown"
        )}
        {e.ipAddress && ` · ${e.ipAddress}`}
      </p>
      <LateReturnLine changes={e.changes} />
      <details className="text-sm">
        <summary className="cursor-pointer text-muted-foreground">
          Details
        </summary>
        <pre className="mt-2 overflow-x-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap wrap-break-word">
          {JSON.stringify(
            { id: e.entityId, changes: e.changes, browser: e.userAgent },
            null,
            2,
          )}
        </pre>
      </details>
    </Card>
  );
}

/** Late returns read as a sentence; other entries only have their raw details. */
function LateReturnLine({ changes }: { changes: AuditLog["changes"] }) {
  const after = changes?.after as Record<string, unknown> | null | undefined;
  if (after?.event !== "LATE_RETURN") return null;
  return (
    <p className="text-sm font-medium text-destructive">
      Late return of {String(after.bookingNumber)}:{" "}
      {formatDuration(Number(after.lateMinutes) * 60_000)} late. Charged{" "}
      {String(after.currencyCode)} {String(after.chargedFee)}
      {after.chargedFee !== after.suggestedFee &&
        ` (suggested ${String(after.suggestedFee)}): ${String(after.reason)}`}
    </p>
  );
}
