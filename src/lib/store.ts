"use client";

import { useSyncExternalStore } from "react";

/** One value kept in this browser. Every component that reads it updates together, in every open tab. */
export function createStore<T>(key: string, empty: T, repair: (saved: unknown) => T) {
  const listeners = new Set<() => void>();
  let raw: string | null = null;
  let value = empty;

  function read() {
    let saved: string | null;
    try {
      saved = localStorage.getItem(key);
    } catch {
      // Storage is blocked: the value lasts until the page closes.
      return value;
    }
    if (saved !== raw) {
      raw = saved;
      try {
        value = saved ? repair(JSON.parse(saved)) : empty;
      } catch {
        value = empty;
      }
    }
    return value;
  }

  function write(change: (current: T) => T) {
    const next = change(read());
    try {
      raw = JSON.stringify(next);
      localStorage.setItem(key, raw);
    } catch {
      raw = null;
    }
    value = next;
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  }

  /** The saved value, or `empty` while the server's page is being taken over. */
  const useValue = () => useSyncExternalStore(subscribe, read, () => empty);
  return { read, write, useValue };
}

const never = () => () => {};
/** False on the server and during the first render: for parts that need what this browser has saved. */
export const useInBrowser = () => useSyncExternalStore(never, () => true, () => false);
