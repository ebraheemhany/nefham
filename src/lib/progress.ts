"use client";

import { useSyncExternalStore } from "react";

/**
 * Which lessons the visitor has watched and solved, keyed by lesson address.
 * Kept in the browser until there are accounts to keep it in.
 */
export type LessonProgress = { watched?: boolean; solved?: boolean };
type Progress = Record<string, LessonProgress>;

const KEY = "nfham:progress";
const NONE: Progress = {};
const listeners = new Set<() => void>();
let saved: string | null = null;
let current: Progress = NONE;

function read(): Progress {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    // Storage is blocked: progress lasts until the page closes.
    return current;
  }
  if (raw !== saved) {
    saved = raw;
    try {
      current = raw ? (JSON.parse(raw) as Progress) : NONE;
    } catch {
      current = NONE;
    }
  }
  return current;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useProgress = () => useSyncExternalStore(subscribe, read, () => NONE);

export function saveProgress(lesson: string, change: LessonProgress) {
  const next = { ...read(), [lesson]: { ...read()[lesson], ...change } };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    current = next;
  }
  listeners.forEach((listener) => listener());
}
