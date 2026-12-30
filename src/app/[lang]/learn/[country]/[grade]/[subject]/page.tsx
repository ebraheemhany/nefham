import { inLang } from "@/i18n/config";
import { getT, inAllLanguages } from "@/i18n/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/client";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Render } from "@/components/home/render";
import { LessonMark } from "@/components/learn/lesson-mark";
import { RememberGrade } from "@/components/learn/remember-grade";
import { ResumeLink } from "@/components/learn/resume-link";
import { SubjectList } from "@/components/learn/subject-list";
import { allCourses, hasQuestions, hasVideo, lessonForms, unitForms, type Unit } from "@/lib/course";
import { getCourse } from "@/lib/server/content";
import { bookPath, examPath, subjectPath } from "@/lib/site";

type Props = PageProps<"/[lang]/learn/[country]/[grade]/[subject]">;

// Every word here depends on the address, so there is no shared shell to show first.
// The pages are built ahead of time and the main links prefetch them whole.
export const instant = false;
// Wait for the whole page, even on a first visit, so that a wrong address answers with a real 404.
export const ensureStatic = "navigation";

export const generateStaticParams = allCourses;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getT();
  const course = await getCourse(await params, t);
  if (!course) return {};
  const { subject, grade, country } = course;
  const place = country.id === "intl" ? grade.name : t("{grade}، {country}", { grade: grade.name, country: country.label });
  return {
    title: t("{subject}، {place}", { subject: subject.name, place }),
    description: t("وحدات ودروس {subject} لطلاب {place}: شرح بالفيديو وتمارين ومعلّم يشرح لك مباشرة.", { subject: subject.name, place }),
    alternates: inAllLanguages(t.lang, course.path),
  };
}

/** Matches the colour of each 3D numeral. */
const tints = ["#fff0bf", "#ffdcd6", "#cff5e2", "#c9ecfd", "#cfe0fb", "#fff0bf"];

async function UnitCard({ unit }: { unit: Unit }) {
  const t = await getT();
  return (
    <article className="unit" style={{ "--tint": tints[(unit.number - 1) % tints.length] } as CSSProperties}>
      <header>
        <h3 className="font-display">
          <span className="sr-only">{t("الوحدة {number}:", { number: unit.number })}</span>{" "}
          <bdi>{unit.title}</bdi>
        </h3>
        <p>{t.count(unit.lessons.length, lessonForms)}</p>
        <Image src={`/numerals/${unit.number}.webp`} alt="" width={320} height={320} sizes="130px" />
      </header>
      <ol>
        {unit.lessons.map((lesson) => (
          <li key={lesson.id}>
            <Link href={lesson.href} data-ready={hasVideo(lesson)} prefetch={hasVideo(lesson) ? true : null}>
              <LessonMark href={lesson.href} number={lesson.number} ready={hasVideo(lesson)} />
              <bdi>{lesson.title}</bdi>
              {hasVideo(lesson) && <span className="unit-ready">{t("فيديو")}</span>}
            </Link>
          </li>
        ))}
      </ol>
    </article>
  );
}

export default async function SubjectPage({ params }: Props) {
  const t = await getT();
  const course = await getCourse(await params, t);
  if (!course) notFound();
  const { country, grade, subject, terms, units, lessons } = course;
  const book = bookPath(country.id, grade.slug, subject.id);
  const tested = lessons.some(hasQuestions);
  const ready = lessons.filter(hasVideo).map(({ href, title }) => ({ href, title }));

  return (
    <main>
      <RememberGrade country={country.id} grade={grade.slug} />
      <section className="course-hero sky" aria-labelledby="course-title">
        <div className="shell course-hero-grid">
          <div className="course-copy">
            <p className="course-place">
              {country.id === "intl" ? grade.name : t("{grade}، {country}", { grade: grade.name, country: country.label })}
              <a href={inLang(t.lang, `/#curriculum-${country.id}`)} className="text-link">
                {t("غيّر الصف")}
              </a>
            </p>
            <h1 id="course-title" className="font-display">
              <bdi>{subject.name}</bdi>
            </h1>
            <p className="course-lead">
              {t("{units} فيها {lessons}.", { units: t.count(units.length, unitForms), lessons: t.count(lessons.length, lessonForms) })}{" "}
              {tested
                ? t("تدرّب على أسئلة الدروس، وشاهد الشرح في الدروس التي عليها علامة تشغيل.")
                : ready.length > 0
                  ? t("الدرس الجاهز عليه علامة تشغيل، والباقي نجهّزه.")
                  : t("نجهّز فيديوهاتها الآن، وحتى تكتمل يشرح لك المعلّم أي درس منها مباشرة.")}
            </p>
            <div className="course-actions">
              {ready.length > 0 && <ResumeLink lessons={ready} />}
              {tested && (
                <Link prefetch href={examPath(country.id, grade.slug, subject.id)} className={`button ${ready.length > 0 ? "button-glass" : "button-sun"}`}>
                  {t("اختبر نفسك")}
                </Link>
              )}
              <Link href={book} className={`button ${ready.length > 0 || tested ? "button-glass" : "button-sun"}`}>
                {t("احجز حصة")}
              </Link>
            </div>
          </div>
          <div aria-hidden className="course-island">
            <Image src={`/islands/${subject.id}.webp`} alt="" width={1280} height={1100} sizes="(min-width: 64rem) 680px, 92vw" preload draggable={false} />
          </div>
        </div>
        <Render name="cloud" sizes="420px" eager className="course-cloud course-cloud-1" />
        <Render name="cloud" sizes="560px" eager className="course-cloud course-cloud-2" />
      </section>
      <nav className="shell subject-bar" aria-label={t("مواد {name}", { name: grade.name })}>
        <SubjectList>
          {grade.subjects.map((item) => (
            <li key={item.id}>
              <Link prefetch href={subjectPath(country.id, grade.slug, item.id)} aria-current={item.id === subject.id ? "page" : undefined}>
                <Render name={item.id} sizes="64px" />
                <bdi>{item.name}</bdi>
              </Link>
            </li>
          ))}
        </SubjectList>
      </nav>
      <div className="terms">
        {terms.map((term) => (
          <section key={term.title ?? "all"} className="shell term" aria-label={term.title ?? t("الوحدات")}>
            {term.title && <h2 className="section-title font-display">{term.title}</h2>}
            <div className="units" data-single={term.units.length === 1}>
              {term.units.map((unit) => (
                <UnitCard key={unit.number} unit={unit} />
              ))}
            </div>
          </section>
        ))}
      </div>
      <section className="shell course-tutor sky" aria-labelledby="course-tutor-title">
        <div>
          <h2 id="course-tutor-title" className="section-title font-display">
            {t("وقفت عند درس؟")}
          </h2>
          <p>{t.rich("معلّم {name} يشرحه لك في حصة مباشرة، ويبدأ من النقطة التي لم تفهمها.", { name: <bdi>{subject.name}</bdi> })}</p>
          <Link href={book} className="button button-sun">
            {t("اطلب معلّمًا")}
          </Link>
        </div>
        <Render name="headset" sizes="300px" className="drift" />
      </section>
    </main>
  );
}
