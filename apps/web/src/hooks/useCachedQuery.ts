import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchWithCache,
  getCacheEntry,
  isCacheStale,
  subscribeCacheKey,
} from '@/services/cache';

interface UseCachedQueryOptions<T> {
  enabled?: boolean;
  staleMs?: number;
  onLoaded?: (data: T) => void;
}

export function useCachedQuery<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: UseCachedQueryOptions<T> = {}
) {
  const { enabled = true, staleMs, onLoaded } = options;
  const fetcherRef = useRef(fetcher);
  const onLoadedRef = useRef(onLoaded);
  fetcherRef.current = fetcher;
  onLoadedRef.current = onLoaded;

  const initialEntry = enabled ? getCacheEntry<T>(key) : null;
  const [data, setData] = useState<T | null>(initialEntry?.data ?? null);
  const [loading, setLoading] = useState<boolean>(enabled && !initialEntry);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const runFetch = useCallback(
    async (force = false) => {
      if (!enabled) return;

      const cached = getCacheEntry<T>(key);
      if (cached) {
        setData(cached.data);
        setLoading(false);
        if (!force && !isCacheStale(cached, staleMs)) {
          return;
        }
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);
      try {
        const result = await fetchWithCache(key, () => fetcherRef.current(), force);
        setData(result.data);
        if (result.fromNetwork) {
          onLoadedRef.current?.(result.data);
        }
      } catch (err) {
        // Si ya teníamos caché, no rompemos la pantalla; solo mostramos error si no hay datos
        if (!cached) {
          setError(err instanceof Error ? err.message : 'Error al cargar los datos.');
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [enabled, key, staleMs]
  );

  useEffect(() => {
    const cached = enabled ? getCacheEntry<T>(key) : null;
    setData(cached?.data ?? null);
    setLoading(enabled && !cached);
    void runFetch(false);

    const unsubscribe = subscribeCacheKey(key, () => {
      const updated = getCacheEntry<T>(key);
      if (updated) {
        setData(updated.data);
      }
    });

    return unsubscribe;
  }, [enabled, key, runFetch]);

  return {
    data,
    loading,
    refreshing,
    error,
    refetch: () => runFetch(true),
  };
}
