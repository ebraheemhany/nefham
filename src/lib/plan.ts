import type { CountryId, SubjectArt } from "@/data/curriculum";
import type { Course, Lesson } from "./course";
import { addDays, parseDay } from "./dates";
import type { Plan } from "./study-doc";

/** 0 is Sunday. */
const weeks: Record<CountryId, { start: number; off: number[] }> = {
  eg: { start: 6, off: [5, 6] },
  sa: { start: 0, off: [5, 6] },
  qa: { start: 0, off: [5, 6] },
  kw: { start: 0, off: [5, 6] },
  ae: { start: 1, off: [6, 0] },
  intl: { start: 1, off: [6, 0] },
};

export const weekdayOf = (day: string) => parseDay(day).getDay();
export const weekStart = (country: CountryId, day: string) => addDays(day, -((weekdayOf(day) - weeks[country].start + 7) % 7));

/** Suggested until the student sets their own: two lessons on every school day. */
export const defaultPlan = (country: CountryId): Plan => ({ days: [0, 1, 2, 3, 4, 5, 6].filter((day) => !weeks[country].off.includes(day)), perDay: 2, skip: [] });

export type PlannedLesson = { subject: SubjectArt; subjectName: string; lesson: Lesson; done: boolean };
export type PlannedDay = { day: string; study: boolean; lessons: PlannedLesson[] };

/**
 * This week, day by day. Nothing is stored: the lessons still to do are dealt out again from today,
 * one subject after another, so a missed day simply moves on.
 */
export function planWeek({ country, courses, plan, today, finished, isFinished }: {
  country: CountryId;
  courses: Course[];
  plan: Plan;
  today: string;
  finished: Record<string, string>;
  isFinished: (lesson: string) => boolean;
}): PlannedDay[] {
  const open = courses.filter((course) => !plan.skip.includes(course.subject.id));
  const waiting = open.map((course) => ({ course, lessons: course.lessons.filter((lesson) => !isFinished(lesson.href)) }));
  const queue: PlannedLesson[] = [];
  for (let i = 0; i < Math.max(0, ...waiting.map((item) => item.lessons.length)); i++) {
    for (const { course, lessons } of waiting) if (lessons[i]) queue.push({ subject: course.subject.id, subjectName: course.subject.name, lesson: lessons[i], done: false });
  }

  const start = weekStart(country, today);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i);
    const study = plan.days.includes(weekdayOf(day));
    const done = courses.flatMap((course) =>
      course.lessons.filter((lesson) => finished[lesson.href] === day).map((lesson) => ({ subject: course.subject.id, subjectName: course.subject.name, lesson, done: true })),
    );
    const room = day >= today && study ? Math.max(0, plan.perDay - done.length) : 0;
    return { day, study, lessons: [...done, ...queue.splice(0, room)] };
  });
}
