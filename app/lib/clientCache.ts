"use client";

import { useState, useEffect, useCallback, useRef } from "react";

// In-memory cache surviving client-side SPA navigation
const memoryCache = new Map<string, any>();

const STORAGE_PREFIX = "compass_cache_";

export function getClientCache<T = any>(key: string): T | null {
  if (memoryCache.has(key)) {
    return memoryCache.get(key) as T;
  }

  if (typeof window !== "undefined") {
    try {
      const item = sessionStorage.getItem(STORAGE_PREFIX + key);
      if (item) {
        const parsed = JSON.parse(item);
        memoryCache.set(key, parsed);
        return parsed as T;
      }
    } catch {
      // Ignore sessionStorage parsing or quota errors
    }
  }

  return null;
}

export function setClientCache<T = any>(key: string, data: T): void {
  memoryCache.set(key, data);
  if (typeof window !== "undefined") {
    try {
      sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
    } catch {
      // Ignore sessionStorage write errors
    }
  }
}

export function deleteClientCache(key: string): void {
  memoryCache.delete(key);
  if (typeof window !== "undefined") {
    try {
      sessionStorage.removeItem(STORAGE_PREFIX + key);
    } catch {
      // Ignore sessionStorage removal errors
    }
  }
}

export function useClientData<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: {
    initialData?: T;
    onSuccess?: (data: T) => void;
    revalidateOnMount?: boolean;
  } = {}
) {
  const { initialData, onSuccess, revalidateOnMount = true } = options;

  // Synchronous cache check so initial render has data without flashing loading state
  const cached = getClientCache<T>(key);
  const hasCache = cached !== null && cached !== undefined;

  const [data, setData] = useState<T>(
    hasCache ? cached! : (initialData as T)
  );
  const [loading, setLoading] = useState<boolean>(!hasCache);
  const [error, setError] = useState<any>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const onSuccessRef = useRef(onSuccess);
  onSuccessRef.current = onSuccess;

  const revalidate = useCallback(async () => {
    try {
      const freshData = await fetcherRef.current();
      setData(freshData);
      setClientCache(key, freshData);
      setError(null);
      if (onSuccessRef.current) {
        onSuccessRef.current(freshData);
      }
      return freshData;
    } catch (err) {
      setError(err);
      console.error(`Revalidation error for ${key}:`, err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [key]);

  const mutate = useCallback(
    (newData: T | ((current: T) => T), shouldRevalidate = false) => {
      setData((prev) => {
        const resolved =
          typeof newData === "function"
            ? (newData as (current: T) => T)(prev)
            : newData;
        setClientCache(key, resolved);
        return resolved;
      });

      if (shouldRevalidate) {
        revalidate();
      }
    },
    [key, revalidate]
  );

  useEffect(() => {
    if (revalidateOnMount) {
      revalidate();
    }
  }, [revalidate, revalidateOnMount]);

  return {
    data,
    loading,
    error,
    mutate,
    revalidate,
  };
}
