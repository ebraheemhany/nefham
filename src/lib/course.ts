/** Turns an address such as /learn/eg/6/math into the subject, its terms and its lessons. */
import { countries, type Country, type Grade, type Subject } from "@/data/curriculum";
import { lessonContent, type LessonContent, type LessonKey } from "@/data/lesson-content";
import { arabic, countIn, type Forms, type T } from "@/i18n/t";
import { sampleCourse, type Published } from "./course-doc";
import { subjectPath } from "./site";

export type Lesson = {
  /** Its lasting address inside the subject, e.g. "2-3". */
  id: string;
  /** Its place in the unit today. */
  number: number;
  title: string;
  href: string;
  /** An interactive lesson written in code. */
  content: LessonContent | null;
  youtube: string | null;
  notes: string;
  /** Sample questions it may use, or null. */
  bank: string | null;
  /** How many questions the team wrote for it. */
  own: number;
};
export type Unit = { number: number; title: string; lessons: Lesson[] };
export type Term = { title: string | null; units: Unit[] };
export type Course = {
  country: Country;
  grade: Grade;
  subject: Subject;
  path: string;
  /** Shown from the sample outlines, because the team has not published this subject. */
  sample: boolean;
  terms: Term[];
  units: Unit[];
  lessons: Lesson[];
};
export type CourseParams = { country: string; grade: string; subject: string };

const termNames = ["الفصل الدراسي الأول", "الفصل الدراسي الثاني", "الفصل الدراسي الثالث"];
export const hasVideo = (lesson: Lesson) => lesson.content !== null || lesson.youtube !== null;
export const hasQuestions = (lesson: Lesson) => lesson.bank !== null || lesson.own > 0;
/** The key a subject is stored under: "eg/6/math". */
export const courseKey = ({ country, grade, subject }: CourseParams) => `${country}/${grade}/${subject}`;

export function findPlace(params: CourseParams, t: T = arabic) {
  const country = t.all(countries).find((c) => c.id === params.country);
  const grade = country?.grades.find((g) => g.slug === params.grade);
  const subject = grade?.subjects.find((s) => s.id === params.subject);
  return country && grade && subject ? { country, grade, subject } : null;
}

/** Give it what the team published, when there is something. On the server, use getCourse instead. */
export function findCourse(params: CourseParams, published?: Published | null, t: T = arabic): Course | null {
  const place = findPlace(params, t);
  if (!place) return null;
  const { country, grade, subject } = place;
  const path = subjectPath(country.id, grade.slug, subject.id);
  const doc = published?.doc ?? sampleCourse(subject.id, grade.level, country.terms);

  const units = doc.units
    .filter((unit) => unit.lessons.length > 0)
    .map((unit, u) => ({
      term: Math.min(unit.term, country.terms),
      number: u + 1,
      title: t.maybe(unit.title),
      lessons: unit.lessons.map(
        (lesson, l): Lesson => ({
          id: lesson.key,
          number: l + 1,
          title: t.maybe(lesson.title),
          href: `${path}/${lesson.key}`,
          content: lesson.content && lesson.content in lessonContent ? t.all(lessonContent[lesson.content as LessonKey]) : null,
          youtube: lesson.youtube,
          notes: lesson.notes,
          bank: lesson.bank,
          own: published?.own[lesson.key] ?? 0,
        }),
      ),
    }));
  const terms = Array.from({ length: country.terms }, (_, i) => ({
    title: country.terms > 1 ? t(termNames[i]) : null,
    units: units.filter((unit) => unit.term === i + 1),
  })).filter((term) => term.units.length > 0);

  // Numbered in the order the page shows them, term by term.
  const ordered = terms.flatMap((term) => term.units);
  ordered.forEach((unit, i) => (unit.number = i + 1));
  return { country, grade, subject, path, sample: !published, terms, units: ordered, lessons: ordered.flatMap((unit) => unit.lessons) };
}

export const allCourses = () =>
  countries.flatMap((country) =>
    country.grades.flatMap((grade) => grade.subjects.map((subject) => ({ country: country.id as string, grade: grade.slug, subject: subject.id as string }))),
  );

/** For the control panel, which speaks Arabic. The site uses t.count. */
export const count = (n: number, { ar }: Pick<Forms, "ar">) => countIn("ar", n, { ar } as Forms);
/** For t.count: درسان، 3 دروس، 16 درسًا. */
export const lessonForms: Forms = { ar: ["درس واحد", "درسان", "دروس", "درسًا"], en: ["lesson", "lessons"], fr: ["leçon", "leçons"], de: ["Lektion", "Lektionen"] };
export const unitForms: Forms = { ar: ["وحدة واحدة", "وحدتان", "وحدات", "وحدة"], en: ["unit", "units"], fr: ["unité", "unités"], de: ["Einheit", "Einheiten"] };
export const questionForms: Forms = { ar: ["سؤال واحد", "سؤالان", "أسئلة", "سؤالًا"], en: ["question", "questions"], fr: ["question", "questions"], de: ["Frage", "Fragen"] };
