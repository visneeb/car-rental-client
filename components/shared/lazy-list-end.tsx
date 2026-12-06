import type { ReactNode, Ref } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/** What follows the items of a useLazyList: error, next-page loader or empty text. */
export function LazyListEnd({
  count,
  hasMore,
  loading,
  error,
  loadMore,
  endRef,
  empty,
}: {
  count: number;
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  loadMore: () => void;
  endRef: Ref<HTMLDivElement>;
  empty: ReactNode;
}) {
  if (error)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p role="alert" className="text-destructive">
          {error}
        </p>
        <Button variant="outline" onClick={loadMore}>
          Try again
        </Button>
      </div>
    );
  if (!hasMore)
    return count === 0 && <p className="text-muted-foreground">{empty}</p>;
  // Scrolling here loads the next page; the button is for keyboards and as a fallback.
  return (
    <div ref={endRef} className="space-y-4">
      {(loading || count === 0) && (
        <Skeleton className="h-48 w-full rounded-xl" />
      )}
      <Button
        variant="ghost"
        className="w-full"
        disabled={loading}
        onClick={loadMore}
      >
        {loading ? "Loading..." : "Load more"}
      </Button>
    </div>
  );
}
