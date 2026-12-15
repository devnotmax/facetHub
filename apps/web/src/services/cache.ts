const STORAGE_PREFIX = 'facethub:cache:v1:';
const DEFAULT_STALE_MS = 30_000; // 30s antes de revalidar en segundo plano

interface CacheRecord<T> {
  data: T;
  updatedAt: number;
}

const memoryCache = new Map<string, CacheRecord<unknown>>();
const inflightRequests = new Map<string, Promise<unknown>>();
const subscribers = new Map<string, Set<() => void>>();

function readStorage<T>(key: string): CacheRecord<T> | null {
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    return JSON.parse(raw) as CacheRecord<T>;
  } catch {
    return null;
  }
}

function writeStorage<T>(key: string, record: CacheRecord<T>): void {
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(record));
  } catch {
    // Ignorar si localStorage está lleno o bloqueado
  }
}

export function getCacheEntry<T>(key: string): CacheRecord<T> | null {
  const mem = memoryCache.get(key) as CacheRecord<T> | undefined;
  if (mem) return mem;

  const stored = readStorage<T>(key);
  if (stored) {
    memoryCache.set(key, stored);
    return stored;
  }
  return null;
}

export function setCacheEntry<T>(key: string, data: T): void {
  const record: CacheRecord<T> = { data, updatedAt: Date.now() };
  memoryCache.set(key, record);
  writeStorage(key, record);

  const subs = subscribers.get(key);
  if (subs) {
    subs.forEach((cb) => cb());
  }
}

export function isCacheStale(entry: CacheRecord<unknown> | null, staleMs = DEFAULT_STALE_MS): boolean {
  if (!entry) return true;
  return Date.now() - entry.updatedAt > staleMs;
}

export function subscribeCacheKey(key: string, listener: () => void): () => void {
  let set = subscribers.get(key);
  if (!set) {
    set = new Set();
    subscribers.set(key, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}

export async function fetchWithCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  force = false
): Promise<{ data: T; fromNetwork: boolean }> {
  const existing = getCacheEntry<T>(key);
  if (!force && existing && !isCacheStale(existing)) {
    return { data: existing.data, fromNetwork: false };
  }

  let pending = inflightRequests.get(key) as Promise<T> | undefined;
  if (!pending) {
    pending = fetcher()
      .then((fresh) => {
        setCacheEntry(key, fresh);
        return fresh;
      })
      .finally(() => {
        inflightRequests.delete(key);
      });
    inflightRequests.set(key, pending);
  }

  const data = await pending;
  return { data, fromNetwork: true };
}

export function invalidateCachePrefix(prefix: string): void {
  for (const key of Array.from(memoryCache.keys())) {
    if (key.startsWith(prefix)) {
      memoryCache.delete(key);
    }
  }
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i -= 1) {
      const storageKey = window.localStorage.key(i);
      if (storageKey && storageKey.startsWith(`${STORAGE_PREFIX}${prefix}`)) {
        window.localStorage.removeItem(storageKey);
      }
    }
  } catch {
    // Ignorar errores de storage
  }
}
