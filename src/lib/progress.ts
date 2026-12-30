"use client";

import { createStore } from "./store";

/**
 * Which lessons the visitor has watched and solved, keyed by lesson address.
 * Kept in the browser until there are accounts to keep it in.
 */
export type LessonProgress = { watched?: boolean; solved?: boolean };
type Progress = Record<string, LessonProgress>;

const store = createStore<Progress>("nfham:progress", {}, (saved) => (saved && typeof saved === "object" ? (saved as Progress) : {}));

export const useProgress = store.useValue;
export const saveProgress = (lesson: string, change: LessonProgress) =>
  store.write((current) => ({ ...current, [lesson]: { ...current[lesson], ...change } }));
export const clearProgress = () => store.write(() => ({}));
