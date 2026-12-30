import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { Metadata } from "next";
import { Link } from "@/i18n/client";
import { notFound } from "next/navigation";
import { Exam } from "@/components/quiz/exam";
import { allCourses, hasQuestions, type Course } from "@/lib/course";
import { getCourse, questionCount } from "@/lib/server/content";
import { bookPath, examPath } from "@/lib/site";
import "@/app/quiz.css";

type Props = PageProps<"/[lang]/learn/[country]/[grade]/[subject]/exam">;

// Like the subject page: built ahead of time, whole, with a real 404 for wrong addresses.
export const instant = false;
export const ensureStatic = "navigation";

const isReady = (course: Course | null) => Boolean(course?.lessons.some(hasQuestions));
export async function generateStaticParams() {
  const courses = await Promise.all(allCourses().map(async (params) => ({ params, course: await getCourse(params) })));
  return courses.filter(({ course }) => isReady(course)).map(({ params }) => params);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const course = await getCourse(await params, t);
  if (!course) return {};
  const { subject, grade, country } = course;
  return {
    title: t("اختبار {subject}، {place}", { subject: subject.name, place: grade.name }),
    ...(isReady(course)
      ? {
          description: t("أسئلة {subject} لطلاب {place}: تدريب بالحل خطوة خطوة، أو امتحان بوقت محدّد.", {
            subject: subject.name,
            place: country.id === "intl" ? grade.name : t("{grade}، {country}", { grade: grade.name, country: country.label }),
          }),
          alternates: inAllLanguages(t.lang, examPath(country.id, grade.slug, subject.id)),
        }
      : { robots: { index: false } }),
  };
}

export default async function ExamPage({ params }: Props) {
  const t = await getT();
  const course = await getCourse(await params, t);
  if (!course) notFound();
  const { country, grade, subject, path } = course;

  if (!isReady(course)) {
    const others = await Promise.all(
      grade.subjects.map(async (item) => ({ item, ready: isReady(await getCourse({ country: country.id, grade: grade.slug, subject: item.id })) })),
    );
    const ready = others.filter((other) => other.ready).map(({ item }) => item);
    return (
      <main className="soon sky">
        <div className="shell">
          <h1 className="section-title font-display mx-auto">{t("نكتب أسئلة هذه المادة")}</h1>
          <p className="section-lead mx-auto">{ready.length > 0 ? t("الاختبارات جاهزة في المواد التالية:") : t("تحتاج إلى التدرّب الآن؟ يحل معك معلّم في حصة مباشرة.")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {ready.map((item) => (
              <Link key={item.id} href={examPath(country.id, grade.slug, item.id)} className="button button-glass">
                <bdi>{item.name}</bdi>
              </Link>
            ))}
            <Link href={bookPath(country.id, grade.slug, subject.id)} className="button button-sun">
              {t("اطلب معلّمًا")}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const units = course.units
    .map(({ number, title, lessons }) => ({
      number,
      title,
      lessons: lessons
        .filter(hasQuestions)
        .map((lesson) => ({ id: lesson.id, title: lesson.title, href: lesson.href, bank: lesson.bank, own: lesson.own, size: questionCount(lesson, subject.id) })),
    }))
    .filter((unit) => unit.lessons.length > 0);

  return (
    <Words of={["quiz"]}>
      <Exam course={{ country: country.id, grade: grade.slug, gradeName: grade.name, subject: subject.id, subjectName: subject.name, path, units }} />
    </Words>
  );
}
