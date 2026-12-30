import type { Course } from "./course";
import { addDays, monthLabel, parseDay } from "./dates";
import type { Study } from "./study-doc";

export type Report = {
  from: string;
  to: string;
  days: number;
  answered: number;
  right: number;
  /** Lessons finished in these seven days. */
  finished: string[];
  weak: { title: string; subject: string; href: string; right: number; total: number }[];
};

const shortDay = (day: string) => `${parseDay(day).getDate()} ${monthLabel(day)}`;
export const period = (report: Report) => `من ${shortDay(report.from)} إلى ${shortDay(report.to)}`;

/** The last seven days, for the student and for whoever follows them. */
export function makeReport(study: Study, courses: Course[], today: string): Report {
  const from = addDays(today, -6);
  const recent = (day: string) => day >= from && day <= today;
  const paths = new Set(courses.map((course) => course.path));
  const results = study.results.filter((result) => recent(result.day) && (result.mode === "review" || paths.has(result.path)));
  const lessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ lesson, subject: course.subject.name })));
  return {
    from,
    to: today,
    days: study.days.filter(recent).length,
    answered: results.reduce((sum, result) => sum + result.total, 0),
    right: results.reduce((sum, result) => sum + result.right, 0),
    finished: lessons.filter(({ lesson }) => recent(study.finished[lesson.href] ?? "")).map(({ lesson, subject }) => `${lesson.title} (${subject})`),
    weak: lessons
      .map(({ lesson, subject }) => {
        const marks = study.marks[lesson.href] ?? "";
        return { title: lesson.title, subject, href: lesson.href, right: [...marks].filter((mark) => mark === "1").length, total: marks.length };
      })
      .filter((item) => item.total > 0 && item.right / item.total < 0.8)
      .sort((a, b) => a.right / a.total - b.right / b.total || b.total - a.total)
      .slice(0, 3),
  };
}

/** The report as a message, for WhatsApp or anywhere else. */
export function reportText(report: Report, gradeName: string) {
  return [
    `تقرير المذاكرة على نفهم: ${gradeName}`,
    period(report),
    "",
    `أيام المذاكرة: ${report.days} من 7`,
    `الأسئلة: ${report.answered}، والصحيح منها ${report.right}`,
    ...(report.finished.length > 0 ? ["", "الدروس المكتملة:", ...report.finished.map((title) => `- ${title}`)] : []),
    ...(report.weak.length > 0 ? ["", "دروس تحتاج إلى مراجعة:", ...report.weak.map((item) => `- ${item.title} (${item.subject}): ${item.right} من ${item.total}`)] : []),
  ].join("\n");
}
