import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Exam } from "@/components/quiz/exam";
import { bankOf, sizeOf } from "@/data/questions";
import { hasBank } from "@/data/questions/available";
import { allCourses, findCourse, type Course } from "@/lib/course";
import { bookPath, examPath } from "@/lib/site";
import "@/app/quiz.css";

type Props = PageProps<"/learn/[country]/[grade]/[subject]/exam">;

// Like the subject page: built ahead of time, whole, with a real 404 for wrong addresses.
export const instant = false;
export const ensureStatic = "navigation";

const isReady = (course: Course | null) => Boolean(course && hasBank(course.subject.id, course.grade.level));
export const generateStaticParams = () => allCourses().filter((params) => isReady(findCourse(params)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = findCourse(await params);
  if (!course) return {};
  const { subject, grade, country } = course;
  return {
    title: `اختبار ${subject.name}، ${grade.name}`,
    ...(isReady(course) ? { description: `أسئلة ${subject.name} لطلاب ${grade.name}، ${country.label}: تدريب بالحل خطوة خطوة، أو امتحان بوقت محدّد.` } : { robots: { index: false } }),
  };
}

export default async function ExamPage({ params }: Props) {
  const course = findCourse(await params);
  if (!course) notFound();
  const { country, grade, subject, path } = course;
  const bank = bankOf(subject.id, grade.level);

  if (!bank) {
    const ready = grade.subjects.filter((item) => hasBank(item.id, grade.level));
    return (
      <main className="soon sky">
        <div className="shell">
          <h1 className="section-title font-display mx-auto">نكتب أسئلة هذه المادة</h1>
          <p className="section-lead mx-auto">{ready.length > 0 ? "الاختبارات جاهزة في المواد التالية:" : "تحتاج إلى التدرّب الآن؟ يحل معك معلّم في حصة مباشرة."}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {ready.map((item) => (
              <Link key={item.id} href={examPath(country.id, grade.slug, item.id)} className="button button-glass">
                <bdi>{item.name}</bdi>
              </Link>
            ))}
            <Link href={bookPath(country.id, grade.slug, subject.id)} className="button button-sun">
              اطلب معلّمًا
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const units = course.units
    .map((unit) => ({ number: unit.number, title: unit.title, lessons: unit.lessons.filter((lesson) => bank[lesson.id]).map(({ id, title, href }) => ({ id, title, href, size: sizeOf(bank[id]) })) }))
    .filter((unit) => unit.lessons.length > 0);

  return (
    <Exam
      course={{ country: country.id, grade: grade.slug, gradeName: grade.name, level: grade.level, subject: subject.id, subjectName: subject.name, path, units }}
    />
  );
}
