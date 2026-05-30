"use client";

import { useCallback, useSyncExternalStore } from "react";

const subscribers = new Map<string, Set<() => void>>();
const cache = new Map<string, unknown>();

function getSubscriberSet(key: string): Set<() => void> {
  let s = subscribers.get(key);
  if (!s) {
    s = new Set();
    subscribers.set(key, s);
  }
  return s;
}

function readSnapshot<T>(key: string, initial: T): T {
  if (cache.has(key)) {
    return cache.get(key) as T;
  }
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      cache.set(key, initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as T;
    cache.set(key, parsed);
    return parsed;
  } catch {
    cache.set(key, initial);
    return initial;
  }
}

function notify(key: string) {
  cache.delete(key);
  getSubscriberSet(key).forEach((cb) => cb());
}

function subscribe(key: string, cb: () => void): () => void {
  const set = getSubscriberSet(key);
  set.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === key) {
      cache.delete(key);
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    set.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePersistentState<T>(
  key: string,
  initial: T,
): [
  T,
  (next: T | ((prev: T) => T)) => void,
  { reset: () => void },
] {
  const value = useSyncExternalStore<T>(
    (cb) => subscribe(key, cb),
    () => readSnapshot(key, initial),
    () => initial,
  );

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      try {
        const prev = readSnapshot(key, initial);
        const resolved =
          typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        localStorage.setItem(key, JSON.stringify(resolved));
        notify(key);
      } catch {
        // ignore
      }
    },
    [key, initial],
  );

  const reset = useCallback(() => {
    try {
      localStorage.removeItem(key);
      notify(key);
    } catch {
      // ignore
    }
  }, [key]);

  return [value, update, { reset }];
}
