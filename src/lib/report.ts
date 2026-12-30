import type { T } from "@/i18n/t";
import { findPlace, type Course } from "./course";
import { addDays, shortDay } from "./dates";
import { skillName } from "./skills/names";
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

export const period = (report: Report, t: T) => t("من {from} إلى {to}", { from: shortDay(report.from, t.lang), to: shortDay(report.to, t.lang) });

/** What a test was about. It was saved with a name, in whatever language the page had that day. */
export function resultName({ path, subject }: { path: string; subject: string }, t: T) {
  const [, area, country, grade, id] = path.split("/");
  return (area === "learn" && findPlace({ country, grade, subject: id }, t)?.subject.name) || t.maybe(subject);
}

/** The last seven days, for the student and for whoever follows them. */
export function makeReport(study: Study, courses: Course[], today: string, t: T): Report {
  const from = addDays(today, -6);
  const recent = (day: string) => day >= from && day <= today;
  const paths = new Set(courses.map((course) => course.path));
  const results = study.results.filter((result) => recent(result.day) && (result.mode === "review" || paths.has(result.path) || result.path.startsWith("/skills/")));
  const lessons = courses.flatMap((course) => course.lessons.map((lesson) => ({ lesson, subject: course.subject.name })));
  return {
    from,
    to: today,
    days: study.days.filter(recent).length,
    answered: results.reduce((sum, result) => sum + result.total, 0),
    right: results.reduce((sum, result) => sum + result.right, 0),
    finished: [
      ...lessons.filter(({ lesson }) => recent(study.finished[lesson.href] ?? "")).map(({ lesson, subject }) => `${lesson.title} (${subject})`),
      ...Object.keys(study.finished).filter((address) => recent(study.finished[address])).map((address) => skillName(address, t)).filter((name) => name !== null),
    ],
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
export function reportText(report: Report, gradeName: string, t: T) {
  return [
    t("تقرير المذاكرة على نفهم: {grade}", { grade: gradeName }),
    period(report, t),
    "",
    t("أيام المذاكرة: {days} من 7", { days: report.days }),
    t("الأسئلة: {answered}، والصحيح منها {right}", { answered: report.answered, right: report.right }),
    ...(report.finished.length > 0 ? ["", t("الدروس المكتملة:"), ...report.finished.map((title) => `- ${title}`)] : []),
    ...(report.weak.length > 0 ? ["", t("دروس تحتاج إلى مراجعة:"), ...report.weak.map((item) => `- ${item.title} (${item.subject}): ${t("{right} من {total}", { right: item.right, total: item.total })}`)] : []),
  ].join("\n");
}
