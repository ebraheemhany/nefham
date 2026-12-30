import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Render } from "@/components/home/render";
import { LessonMark } from "@/components/learn/lesson-mark";
import { LessonNotes } from "@/components/learn/lesson-notes";
import { LessonRoom } from "@/components/learn/lesson-room";
import { RememberGrade } from "@/components/learn/remember-grade";
import { hasBank } from "@/data/questions/available";
import { allCourses, findCourse, type Lesson } from "@/lib/course";
import { bookPath, examPath } from "@/lib/site";

type Props = PageProps<"/learn/[country]/[grade]/[subject]/[lesson]">;

// Every word here depends on the address, so there is no shared shell to show first.
// The pages are built ahead of time and the main links prefetch them whole.
export const instant = false;
// Wait for the whole page, even on a first visit, so that a wrong address answers with a real 404.
export const ensureStatic = "navigation";

/** Finished lessons are built ahead of time. The rest are rendered on their first visit. */
export const generateStaticParams = () =>
  allCourses().flatMap((params) => (findCourse(params)?.lessons ?? []).filter((lesson) => lesson.content).map((lesson) => ({ ...params, lesson: lesson.id })));

async function find(params: Props["params"]) {
  const { lesson: id, ...rest } = await params;
  const course = findCourse(rest);
  const index = course?.lessons.findIndex((lesson) => lesson.id === id) ?? -1;
  if (!course || index < 0) return null;
  const lesson = course.lessons[index];
  const unit = course.units.find((item) => item.lessons.includes(lesson));
  return unit ? { course, unit, lesson, next: course.lessons[index + 1] } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return {};
  const { course, lesson } = found;
  return {
    title: `${lesson.title}: ${course.subject.name}، ${course.grade.name}`,
    // Nothing to find on the page until the lesson has a video or questions.
    ...(lesson.content
      ? { description: `شرح ${lesson.title} بالفيديو، وتمارين تحلّها بنفسك، وخلاصة الدرس.` }
      : hasBank(course.subject.id, course.grade.level)
        ? { description: `أسئلة على درس ${lesson.title}، وكل سؤال معه حلّه.` }
        : { robots: { index: false } }),
  };
}

function LessonLinks({ lessons, current }: { lessons: Lesson[]; current?: Lesson }) {
  return (
    <ol>
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <Link href={lesson.href} aria-current={lesson === current ? "page" : undefined}>
            <LessonMark href={lesson.href} number={lesson.number} ready={lesson.content !== null} />
            <bdi>{lesson.title}</bdi>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default async function LessonPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { course, unit, lesson, next } = found;
  const { country, subject, grade, path } = course;
  const book = bookPath(country.id, grade.slug, subject.id, lesson.id);
  const practise = hasBank(subject.id, grade.level) ? examPath(country.id, grade.slug, subject.id, lesson.id) : null;
  // Beside a player there is room to show what comes after this unit.
  const after = lesson.content ? course.units[unit.number] : undefined;
  const another = course.lessons.find((item) => item.content && item !== lesson);

  const playlist = (
    <aside className="playlist" data-player={lesson.content !== null} aria-label={`دروس وحدة ${unit.title}`}>
      <header>
        <Image src={`/numerals/${unit.number}.webp`} alt="" width={320} height={320} sizes="72px" />
        <div>
          <p>الوحدة {unit.number}</p>
          <h2 className="font-display">
            <bdi>{unit.title}</bdi>
          </h2>
        </div>
      </header>
      <div className="playlist-lessons">
        <LessonLinks lessons={unit.lessons} current={lesson} />
        {after && (
          <div className="playlist-after">
            <h3 className="font-display">
              <Image src={`/numerals/${after.number}.webp`} alt="" width={320} height={320} sizes="48px" />
              <span>
                <span className="sr-only">الوحدة {after.number}: </span>
                <bdi>{after.title}</bdi>
              </span>
            </h3>
            <LessonLinks lessons={after.lessons} />
          </div>
        )}
      </div>
      <div className="playlist-help">
        <Render name="headset" sizes="96px" />
        <p>
          <strong className="font-display">ما زال صعبًا؟</strong>
          <Link href={book} className="text-link">
            اطلب معلّمًا
          </Link>
        </p>
      </div>
    </aside>
  );

  return (
    <main>
      <RememberGrade country={country.id} grade={grade.slug} />
      <div className="lesson-top sky">
        <div className="shell">
          <Link prefetch href={path} className="back-link">
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 5l7 7-7 7" />
            </svg>
            <span>
              <bdi>{subject.name}</bdi>، {grade.name}
            </span>
          </Link>
          <h1 className="font-display">
            <bdi>{lesson.title}</bdi>
          </h1>
        </div>
      </div>

      <div className="shell lesson-body">
        {lesson.content ? (
          <LessonRoom
            href={lesson.href}
            lesson={lesson.content}
            playlist={playlist}
            notes={<LessonNotes notes={lesson.content.notes} />}
            done={{ href: path, label: `ارجع إلى دروس ${subject.name}`, text: "علامة الدرس الآن خضراء في صفحة المادة." }}
          />
        ) : (
          <div className="room">
            <section className="lesson-wait sky" aria-labelledby="wait-title">
              <Image src={`/islands/${subject.id}.webp`} alt="" width={1280} height={1100} sizes="(min-width: 64rem) 420px, 70vw" preload />
              <div>
                <h2 id="wait-title" className="font-display">
                  {practise ? "تدرّب على هذا الدرس" : "نجهّز شرح هذا الدرس"}
                </h2>
                <p>{practise ? "أسئلته جاهزة، وكل سؤال معه حلّه. أما الفيديو فنجهّزه." : "تحتاجه الآن؟ يشرحه لك معلّم في حصة مباشرة."}</p>
                <div className="course-actions">
                  {practise && (
                    <Link prefetch href={practise} className="button button-sun">
                      ابدأ التدريب
                    </Link>
                  )}
                  <Link href={book} className={`button ${practise ? "button-glass" : "button-sun"}`}>
                    اطلب معلّمًا
                  </Link>
                  {another && !practise && (
                    <Link href={another.href} className="button button-glass">
                      شاهد&nbsp;<bdi>{another.title}</bdi>
                    </Link>
                  )}
                </div>
              </div>
            </section>
            {playlist}
          </div>
        )}

        {practise && lesson.content && (
          <Link prefetch href={practise} className="more-practice">
            <Render name="balloon" sizes="96px" />
            <span>
              <strong className="font-display">أسئلة أكثر على هذا الدرس</strong>
              <span>كل سؤال معه حلّه، وما تخطئ فيه نعيده عليك لاحقًا.</span>
            </span>
          </Link>
        )}

        {next && (
          <Link prefetch href={next.href} className="next-lesson">
            <span>الدرس التالي</span>
            <strong className="font-display">
              <bdi>{next.title}</bdi>
            </strong>
            <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </Link>
        )}
      </div>
    </main>
  );
}
