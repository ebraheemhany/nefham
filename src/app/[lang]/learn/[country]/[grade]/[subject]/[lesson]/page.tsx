import { getT, inAllLanguages, Words } from "@/i18n/server";
import type { T } from "@/i18n/t";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/client";
import { notFound } from "next/navigation";
import { Render } from "@/components/home/render";
import { LessonMark } from "@/components/learn/lesson-mark";
import { LessonNotes } from "@/components/learn/lesson-notes";
import { LessonRoom } from "@/components/learn/lesson-room";
import { RememberGrade } from "@/components/learn/remember-grade";
import { LessonVideo } from "@/components/learn/lesson-video";
import { allCourses, hasQuestions, hasVideo, type Lesson } from "@/lib/course";
import { getCourse } from "@/lib/server/content";
import { bookPath, examPath } from "@/lib/site";

type Props = PageProps<"/[lang]/learn/[country]/[grade]/[subject]/[lesson]">;

// Every word here depends on the address, so there is no shared shell to show first.
// The pages are built ahead of time and the main links prefetch them whole.
export const instant = false;
// Wait for the whole page, even on a first visit, so that a wrong address answers with a real 404.
export const ensureStatic = "navigation";

/** Finished lessons are built ahead of time. The rest are rendered on their first visit. */
export async function generateStaticParams() {
  const courses = await Promise.all(allCourses().map(async (params) => ({ params, course: await getCourse(params) })));
  return courses.flatMap(({ params, course }) => (course?.lessons ?? []).filter(hasVideo).map((lesson) => ({ ...params, lesson: lesson.id })));
}

async function find(params: Props["params"], t: T) {
  const { lesson: id, ...rest } = await params;
  const course = await getCourse(rest, t);
  const index = course?.lessons.findIndex((lesson) => lesson.id === id) ?? -1;
  if (!course || index < 0) return null;
  const lesson = course.lessons[index];
  const unit = course.units.find((item) => item.lessons.includes(lesson));
  return unit ? { course, unit, lesson, next: course.lessons[index + 1] } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const found = await find(params, t);
  if (!found) return {};
  const { course, lesson } = found;
  return {
    title: t("{title}: {subject}، {place}", { title: lesson.title, subject: course.subject.name, place: course.grade.name }),
    ...(hasVideo(lesson) || hasQuestions(lesson) ? { alternates: inAllLanguages(t.lang, lesson.href) } : {}),
    // Nothing to find on the page until the lesson has a video or questions.
    ...(hasVideo(lesson)
      ? { description: t("شرح {title} بالفيديو، وتمارين تحلّها بنفسك، وخلاصة الدرس.", { title: lesson.title }) }
      : hasQuestions(lesson)
        ? { description: t("أسئلة على درس {title}، وكل سؤال معه حلّه.", { title: lesson.title }) }
        : { robots: { index: false } }),
  };
}

function LessonLinks({ lessons, current }: { lessons: Lesson[]; current?: Lesson }) {
  return (
    <ol>
      {lessons.map((lesson) => (
        <li key={lesson.id}>
          <Link href={lesson.href} aria-current={lesson === current ? "page" : undefined}>
            <LessonMark href={lesson.href} number={lesson.number} ready={hasVideo(lesson)} />
            <bdi>{lesson.title}</bdi>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export default async function LessonPage({ params }: Props) {
  const t = await getT();
  const found = await find(params, t);
  if (!found) notFound();
  const { course, unit, lesson, next } = found;
  const { country, subject, grade, path } = course;
  const book = bookPath(country.id, grade.slug, subject.id, lesson.id);
  const practise = hasQuestions(lesson) ? examPath(country.id, grade.slug, subject.id, lesson.id) : null;
  // Beside a player there is room to show what comes after this unit.
  const after = hasVideo(lesson) ? course.units[unit.number] : undefined;
  const another = course.lessons.find((item) => hasVideo(item) && item !== lesson);

  const playlist = (
    <aside className="playlist" data-player={hasVideo(lesson)} aria-label={t("دروس وحدة {title}", { title: unit.title })}>
      <header>
        <Image src={`/numerals/${unit.number}.webp`} alt="" width={320} height={320} sizes="72px" />
        <div>
          <p>{t("الوحدة {number}", { number: unit.number })}</p>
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
                <span className="sr-only">{t("الوحدة {number}:", { number: after.number })}</span>{" "}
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
          <strong className="font-display">{t("ما زال صعبًا؟")}</strong>
          <Link href={book} className="text-link">
            {t("اطلب معلّمًا")}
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
            <span>{t.rich("{subject}، {place}", { subject: <bdi>{subject.name}</bdi>, place: grade.name })}</span>
          </Link>
          <h1 className="font-display">
            <bdi>{lesson.title}</bdi>
          </h1>
        </div>
      </div>
      <div className="shell lesson-body">
        {lesson.content ? (
          <Words of={["home"]}>
            <LessonRoom
              href={lesson.href}
              lesson={lesson.content}
              playlist={playlist}
              notes={<LessonNotes notes={lesson.content.notes} />}
              done={{ href: path, label: t("ارجع إلى دروس {name}", { name: subject.name }), text: t("علامة الدرس الآن خضراء في صفحة المادة.") }}
            />
          </Words>
        ) : lesson.youtube ? (
          <div className="room">
            <LessonVideo href={lesson.href} title={lesson.title} youtube={lesson.youtube} subject={subject.id} />
            {playlist}
          </div>
        ) : (
          <div className="room">
            <section className="lesson-wait sky" aria-labelledby="wait-title">
              <Image src={`/islands/${subject.id}.webp`} alt="" width={1280} height={1100} sizes="(min-width: 64rem) 420px, 70vw" preload />
              <div>
                <h2 id="wait-title" className="font-display">
                  {practise ? t("تدرّب على هذا الدرس") : t("نجهّز شرح هذا الدرس")}
                </h2>
                <p>{practise ? t("أسئلته جاهزة، وكل سؤال معه حلّه. أما الفيديو فنجهّزه.") : t("تحتاجه الآن؟ يشرحه لك معلّم في حصة مباشرة.")}</p>
                <div className="course-actions">
                  {practise && (
                    <Link prefetch href={practise} className="button button-sun">
                      {t("ابدأ التدريب")}
                    </Link>
                  )}
                  <Link href={book} className={`button ${practise ? "button-glass" : "button-sun"}`}>
                    {t("اطلب معلّمًا")}
                  </Link>
                  {another && !practise && (
                    <Link href={another.href} className="button button-glass">
                      <span>{t.rich("شاهد {title}", { title: <bdi>{another.title}</bdi> })}</span>
                    </Link>
                  )}
                </div>
              </div>
            </section>
            {playlist}
          </div>
        )}
        {lesson.notes && (
          <section className="notebook" aria-labelledby="written-notes">
            <Render name="pencil" sizes="200px" className="notebook-pencil drift" />
            <h2 id="written-notes" className="font-display">
              {t("اكتبها في كرّاستك")}
            </h2>
            <div className="notebook-text">
              {lesson.notes.split(/\n+/).map((line, i) => (
                <p key={i} dir="auto">
                  {line}
                </p>
              ))}
            </div>
          </section>
        )}
        {practise && hasVideo(lesson) && (
          <Link prefetch href={practise} className="more-practice">
            <Render name="balloon" sizes="96px" />
            <span>
              <strong className="font-display">{t("أسئلة أكثر على هذا الدرس")}</strong>
              <span>{t("كل سؤال معه حلّه، وما تخطئ فيه نعيده عليك لاحقًا.")}</span>
            </span>
          </Link>
        )}
        {next && (
          <Link prefetch href={next.href} className="next-lesson">
            <span>{t("الدرس التالي")}</span>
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
