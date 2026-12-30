"use client";

import { countries } from "@/data/curriculum";
import type { Question } from "@/data/questions";
import { addDays, isoDay } from "./dates";
import { progressStore, saveProgress, useProgress } from "./progress";
import { createStore } from "./store";
import { EMPTY_STUDY, KEEP, mistakeKey, repairStudy, REVIEW_AFTER, trim, type Home, type Mode, type Plan, type Study } from "./study-doc";

export type { Mode, Plan } from "./study-doc";

/**
 * What the student has answered, got wrong and planned.
 * It lives in this browser. When they are signed in, account.ts keeps the server's copy in step.
 */
export const studyStore = createStore<Study>("nfham:study", EMPTY_STUDY, repairStudy);
export const useStudy = studyStore.useValue;

export type Answer = { lesson: string; title: string; question: Question; right: boolean };
export type Run = { subject: string; path: string; mode: Mode; seconds: number; answers: Answer[] };

/** Four of the last five answers right, with at least three answers. */
function knows(marks: string | undefined) {
  const last = (marks ?? "").slice(-5);
  return last.length >= 3 && [...last].filter((mark) => mark === "1").length / last.length >= 0.8;
}
const withDay = (days: string[], day: string) => (days.includes(day) ? days : [...days, day]);

/** The grade an address belongs to, for students who went straight to a lesson or an exam. */
function gradeOf(path: string): Home | null {
  const [, , id, grade] = path.split("/");
  const country = countries.find((item) => item.id === id);
  return country?.grades.some((item) => item.slug === grade) ? { country: country.id, grade } : null;
}

export function finishLesson(lesson: string) {
  const today = isoDay(new Date());
  saveProgress(lesson, { watched: true, solved: true });
  studyStore.write((study) => trim({ ...study, home: study.home ?? gradeOf(lesson), finished: { ...study.finished, [lesson]: study.finished[lesson] ?? today }, days: withDay(study.days, today) }));
}

export function recordRun({ answers, ...run }: Run) {
  const today = isoDay(new Date());
  const at = Date.now();
  studyStore.write((study) => {
    const marks = { ...study.marks };
    const touched = { ...study.touched };
    const finished = { ...study.finished };
    const mistakes = new Map(study.mistakes.map((mistake) => [mistakeKey(mistake), mistake]));
    for (const { lesson, title, question, right } of answers) {
      marks[lesson] = `${marks[lesson] ?? ""}${right ? 1 : 0}`.slice(-KEEP.marks);
      touched[lesson] = at;
      const key = mistakeKey({ question });
      const known = mistakes.get(key);
      if (!right) mistakes.set(key, { lesson, title, question, step: 0, due: addDays(today, REVIEW_AFTER[0]), at });
      else if (known && known.step < REVIEW_AFTER.length) {
        const step = known.step + 1;
        mistakes.set(key, { ...known, step, due: addDays(today, REVIEW_AFTER[step] ?? 0), at });
      }
    }
    for (const { lesson } of answers) if (knows(marks[lesson])) finished[lesson] ??= today;
    const result = { ...run, at, day: today, right: answers.filter((answer) => answer.right).length, total: answers.length };
    return trim({ ...study, home: study.home ?? gradeOf(run.path), marks, touched, finished, mistakes: [...mistakes.values()], days: withDay(study.days, today), results: [...study.results, result] });
  });
  // A lesson answered well earns its green tick on the subject page.
  const { finished } = studyStore.read();
  for (const lesson of new Set(answers.map((answer) => answer.lesson))) if (finished[lesson]) saveProgress(lesson, { solved: true });
}

/** Mistakes still being reviewed. Learned ones stay in the data for a while, out of sight. */
export const openMistakes = (study: Study) => study.mistakes.filter((mistake) => mistake.step < REVIEW_AFTER.length);

export const saveHome = (home: Home) => studyStore.write((study) => ({ ...study, home, homeAt: Date.now() }));
/** Keeps the grade of the first subject page a visitor opens, unless they already chose one. */
export const suggestHome = (home: Home) => {
  if (!studyStore.read().home) studyStore.write((study) => ({ ...study, home }));
};
export const savePlan = (plan: Plan) => studyStore.write((study) => ({ ...study, plan, planAt: Date.now() }));

/** Clears the student's work, their plan and their ticks, here and on their other devices. */
export function forgetEverything() {
  progressStore.write(() => ({}), true);
  studyStore.write((study) => ({ ...EMPTY_STUDY, epoch: Math.max(Date.now(), study.epoch + 1) }));
}

/** Tells whether a lesson is finished: its exercises solved, or its questions answered well. */
export function useFinished() {
  const progress = useProgress();
  const { finished } = useStudy();
  return (lesson: string) => Boolean(progress[lesson]?.solved || finished[lesson]);
}
