"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "@/lib/api";
import { loadAfter, type Page } from "@/lib/paging";

export function useLazyList<T extends { id: string }>(
  pageSize: number,
  fetchPage: (page: number) => Promise<Page<T>>,
) {
  const [items, setItems] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [end, endRef] = useState<HTMLElement | null>(null);
  const busy = useRef(false);

  const loadMore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      const { fresh, done } = await loadAfter(items, pageSize, fetchPage);
      setItems((current) => [
        ...current,
        ...fresh.filter((f) => !current.some((c) => c.id === f.id)),
      ]);
      setHasMore(!done);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, [items, pageSize, fetchPage]);

  // After an error nothing loads by itself; the retry button calls loadMore.
  useEffect(() => {
    if (!end || !hasMore || loading || error) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && loadMore(),
      { rootMargin: "200px" },
    );
    observer.observe(end);
    return () => observer.disconnect();
  }, [end, hasMore, loading, error, loadMore]);

  return { items, setItems, hasMore, loading, error, loadMore, endRef };
}
