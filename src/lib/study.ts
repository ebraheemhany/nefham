"use client";

import type { CountryId, SubjectArt } from "@/data/curriculum";
import type { Question } from "@/data/questions";
import { addDays, isoDay } from "./dates";
import { clearProgress, saveProgress, useProgress } from "./progress";
import { createStore } from "./store";

/**
 * What the student has answered, got wrong and planned.
 * Kept in this browser until there are accounts. Everything passes through this file,
 * so moving it to a server later changes nothing else.
 */
export type Mistake = {
  /** Lesson address, and its title for the review page. */
  lesson: string;
  title: string;
  question: Question;
  /** How many reviews in a row went well. */
  step: number;
  /** The day it comes back. */
  due: string;
};
export type Result = { day: string; subject: string; path: string; mode: Mode; right: number; total: number; seconds: number };
export type Mode = "train" | "exam" | "review";
export type Plan = { days: number[]; perDay: number; skip: SubjectArt[] };
export type Study = {
  home: { country: CountryId; grade: string } | null;
  plan: Plan | null;
  /** Days on which something was answered. */
  days: string[];
  /** The latest answers in each lesson, oldest first: 1 right, 0 wrong. */
  marks: Record<string, string>;
  /** The day each lesson was finished. */
  finished: Record<string, string>;
  mistakes: Mistake[];
  results: Result[];
};

const EMPTY: Study = { home: null, plan: null, days: [], marks: {}, finished: {}, mistakes: [], results: [] };
const list = <T>(value: unknown) => (Array.isArray(value) ? (value as T[]) : []);
const map = (value: unknown) => (value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, string>) : {});
const store = createStore<Study>("nfham:study", EMPTY, (saved) => {
  const from = (saved ?? {}) as Partial<Study>;
  return {
    home: from.home ?? null,
    plan: from.plan ?? null,
    days: list(from.days),
    marks: map(from.marks),
    finished: map(from.finished),
    mistakes: list(from.mistakes),
    results: list(from.results),
  };
});
export const useStudy = store.useValue;

/** A mistake comes back after a day, then three, then a week. Right all three times, and it is gone. */
export const REVIEW_AFTER = [1, 3, 7];
const KEEP = { days: 370, mistakes: 200, results: 100, marks: 10 };

export type Answer = { lesson: string; title: string; question: Question; right: boolean };
export type Run = { subject: string; path: string; mode: Mode; seconds: number; answers: Answer[] };

const keyOf = (question: Question) => JSON.stringify([question.prompt, question.table ?? null, question.options[question.answer]]);

/** Four of the last five answers right, with at least three answers. */
function knows(marks: string | undefined) {
  const last = (marks ?? "").slice(-5);
  return last.length >= 3 && [...last].filter((mark) => mark === "1").length / last.length >= 0.8;
}

export function finishLesson(lesson: string) {
  const today = isoDay(new Date());
  saveProgress(lesson, { watched: true, solved: true });
  store.write((study) => ({
    ...study,
    finished: { ...study.finished, [lesson]: study.finished[lesson] ?? today },
    days: study.days.includes(today) ? study.days : [...study.days, today].slice(-KEEP.days),
  }));
}

export function recordRun({ answers, ...run }: Run) {
  const today = isoDay(new Date());
  store.write((study) => {
    const marks = { ...study.marks };
    const mistakes = new Map(study.mistakes.map((mistake) => [keyOf(mistake.question), mistake]));
    for (const { lesson, title, question, right } of answers) {
      marks[lesson] = `${marks[lesson] ?? ""}${right ? 1 : 0}`.slice(-KEEP.marks);
      const key = keyOf(question);
      const known = mistakes.get(key);
      if (!right) mistakes.set(key, { lesson, title, question, step: 0, due: addDays(today, REVIEW_AFTER[0]) });
      else if (known && known.step + 1 >= REVIEW_AFTER.length) mistakes.delete(key);
      else if (known) mistakes.set(key, { ...known, step: known.step + 1, due: addDays(today, REVIEW_AFTER[known.step + 1]) });
    }
    const finished = { ...study.finished };
    for (const { lesson } of answers) if (knows(marks[lesson])) finished[lesson] ??= today;
    return {
      ...study,
      marks,
      finished,
      mistakes: [...mistakes.values()].slice(-KEEP.mistakes),
      days: study.days.includes(today) ? study.days : [...study.days, today].slice(-KEEP.days),
      results: [...study.results, { ...run, day: today, right: answers.filter((answer) => answer.right).length, total: answers.length }].slice(-KEEP.results),
    };
  });
  // A lesson answered well earns its green tick on the subject page.
  const { finished } = store.read();
  for (const lesson of new Set(answers.map((answer) => answer.lesson))) if (finished[lesson]) saveProgress(lesson, { solved: true });
}

export const saveHome = (home: NonNullable<Study["home"]>) => store.write((study) => ({ ...study, home }));
/** Keeps the grade of the first subject page a visitor opens, unless they already chose one. */
export const suggestHome = (home: NonNullable<Study["home"]>) => {
  if (!store.read().home) saveHome(home);
};
export const savePlan = (plan: Plan) => store.write((study) => ({ ...study, plan }));
/** Clears this browser: the student's work, their plan and their ticks. */
export function forgetEverything() {
  store.write(() => EMPTY);
  clearProgress();
}

/** Tells whether a lesson is finished: its exercises solved, or its questions answered well. */
export function useFinished() {
  const progress = useProgress();
  const { finished } = useStudy();
  return (lesson: string) => Boolean(progress[lesson]?.solved || finished[lesson]);
}
