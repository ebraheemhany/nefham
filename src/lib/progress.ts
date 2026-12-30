"use client";

import { createStore } from "./store";
import { repairProgress, type LessonProgress, type Progress } from "./study-doc";

/** Which lessons the visitor has watched and solved, for the ticks beside them. */
export const progressStore = createStore<Progress>("nfham:progress", {}, repairProgress);

export const useProgress = progressStore.useValue;
export const saveProgress = (lesson: string, change: LessonProgress) =>
  progressStore.write((current) => ({ ...current, [lesson]: { ...current[lesson], ...change } }));
