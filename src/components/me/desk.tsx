"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useMemo, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Render } from "@/components/home/render";
import { CountryPick, GradePick } from "@/components/site/school-picks";
import { countries, type CountryId } from "@/data/curriculum";
import type { Forms } from "@/i18n/t";
import { useAccount } from "@/lib/account";
import { courseKey, findCourse, hasQuestions, lessonForms, type Course } from "@/lib/course";
import { usePublished } from "@/lib/published";
import { dayLabel, isoDay, parseDay, weekdayLabel } from "@/lib/dates";
import { defaultPlan, planWeek, weekdayOf, weekStart } from "@/lib/plan";
import { makeReport, period, reportText, resultName } from "@/lib/report";
import { examPath } from "@/lib/site";
import { forgetEverything, openMistakes, saveHome, savePlan, useFinished, useStudy, type Plan } from "@/lib/study";
import { AccountPanel } from "./account-panel";

const never = () => () => {};
/** Empty on the server: only the browser knows which day it is, and what was saved in it. */
const useToday = () =>
  useSyncExternalStore(
    never,
    () => isoDay(new Date()),
    () => "",
  );

const mistakeForms: Forms = { ar: ["خطأ واحدًا", "خطأين", "أخطاء", "خطأ"], en: ["mistake", "mistakes"], fr: ["erreur", "erreurs"], de: ["Fehler", "Fehler"] };
const Tick = () => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 13l4.5 4.5L19 7.5" />
  </svg>
);

export function Desk() {
  const t = useT();
  const study = useStudy();
  const day = useToday();
  const isFinished = useFinished();
  const countryId = study.home?.country ?? "eg";
  const known = t.all(countries);
  const country = known.find((item) => item.id === countryId) ?? known[0];
  const grade = country.grades.find((item) => item.slug === (study.home?.grade ?? "6")) ?? country.grades[0];
  const published = usePublished(country.id, grade.slug);
  const courses = useMemo(
    () =>
      grade.subjects
        .map((subject) => ({ country: country.id, grade: grade.slug, subject: subject.id }))
        .map((params) => findCourse(params, published?.[courseKey(params)], t))
        .filter((course): course is Course => course !== null),
    [country, grade, published, t],
  );
  // Nothing can be planned until we know which lessons the grade has.
  const today = published ? day : "";
  const plan = study.plan ?? defaultPlan(country.id);
  const week = today ? planWeek({ country: country.id, courses, plan, today, finished: study.finished, isFinished }) : [];
  const due = today ? openMistakes(study).filter((mistake) => mistake.due <= today) : [];
  const now = week.find((item) => item.day === today);
  const tested = courses.find((course) => course.lessons.some(hasQuestions));
  const gradeName = country.id === "intl" ? grade.name : t("{grade}، {country}", { grade: grade.name, country: country.label });

  return (
    <main>
      <section className="desk-hero sky" aria-labelledby="desk-title">
        <div className="shell">
          <h1 id="desk-title" className="font-display">
            {t("مكتبي")}
          </h1>
          <div className="desk-grade">
            <CountryPick
              quiet
              tone="glass"
              value={country.id}
              onChange={(id) => {
                const next = countries.find((item) => item.id === id) ?? country;
                saveHome({ country: next.id, grade: (next.grades.find((item) => item.slug === grade.slug) ?? next.grades[0]).slug });
              }}
            />
            <GradePick quiet tone="glass" country={country} value={grade.slug} onChange={(slug) => saveHome({ country: country.id, grade: slug })} />
          </div>
          <ul className="islands" style={{ "--n": courses.length } as CSSProperties}>
            {courses.map((course, i) => {
              const done = course.lessons.filter((lesson) => isFinished(lesson.href)).length;
              return (
                <li key={course.path} style={{ "--i": i } as CSSProperties}>
                  <Link prefetch href={course.path}>
                    <Image
                      src={`/islands/${course.subject.id}.webp`}
                      alt=""
                      width={1280}
                      height={1100}
                      sizes="(min-width: 64rem) 260px, 45vw"
                      loading="eager"
                      draggable={false}
                    />
                    <span>
                      <strong className="font-display">
                        <bdi>{course.subject.name}</bdi>
                      </strong>
                      {published ? t("{done} من {lessons}", { done, lessons: t.count(course.lessons.length, lessonForms) }) : "\u00a0"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
        <Render name="cloud" sizes="560px" eager className="desk-cloud desk-cloud-1" />
        <Render name="cloud" sizes="560px" eager className="desk-cloud desk-cloud-2" />
      </section>
      <section className="shell desk-today" aria-labelledby="today-title">
        <div className="desk-today-top">
          <h2 id="today-title" className="font-display">
            {t("اليوم")}
          </h2>
          <p>{today && dayLabel(today, t.lang)}</p>
        </div>
        <ul>
          {due.length > 0 && (
            <li>
              <Link href="/me/review" className="task task-review">
                <Render name="pencil" sizes="64px" />
                <span>
                  <strong>{t("راجع {mistakes}", { mistakes: t.count(due.length, mistakeForms) })}</strong>
                  <span>{t("أخطاء سابقة حان وقتها. نعيدها عليك حتى تثبت.")}</span>
                </span>
              </Link>
            </li>
          )}
          {now?.lessons.map(({ subject, subjectName, lesson, done }) => (
            <li key={lesson.href}>
              <Link href={lesson.href} className="task" data-done={done}>
                <Render name={subject} sizes="64px" />
                <span>
                  <strong>
                    <bdi>{lesson.title}</bdi>
                  </strong>
                  <span>
                    <bdi>{subjectName}</bdi>
                    {done && t("، أتممته")}
                  </span>
                </span>
                {done && (
                  <i>
                    <Tick />
                  </i>
                )}
              </Link>
            </li>
          ))}
          {today && due.length === 0 && now?.lessons.length === 0 && (
            <li className="task-none">
              <p>{now.study ? t("أتممت كل دروس خطتك.") : t("لا دروس في خطتك اليوم.")}</p>
              {tested && (
                <Link href={examPath(country.id, grade.slug, tested.subject.id)} className="text-link">
                  {t("جرّب اختبارًا قصيرًا")}
                </Link>
              )}
            </li>
          )}
          {!today && [0, 1].map((i) => <li key={i} aria-hidden className="task task-empty" />)}
        </ul>
      </section>
      <Week week={week} today={today} country={country.id} courses={courses} plan={plan} suggested={!study.plan} studied={study.days} />
      {today && (
        <Follow
          report={makeReport(study, courses, today, t)}
          gradeName={gradeName}
          results={study.results}
          practise={(href) =>
            courses.some((course) => course.lessons.some((lesson) => lesson.href === href && hasQuestions(lesson))) ? href.replace(/\/([^/]+)$/, "/exam?lesson=$1") : href
          }
        />
      )}
      <AccountPanel />
    </main>
  );
}

function Week({
  week,
  today,
  country,
  courses,
  plan,
  suggested,
  studied,
}: {
  week: ReturnType<typeof planWeek>;
  today: string;
  country: CountryId;
  courses: Course[];
  plan: Plan;
  suggested: boolean;
  studied: string[];
}) {
  const t = useT();
  // The names of the days, in this country's order. Any week will do.
  const names = Array.from({ length: 7 }, (_, i) => {
    const start = parseDay(weekStart(country, "2027-01-06"));
    start.setDate(start.getDate() + i);
    return isoDay(start);
  });
  const toggle = <V,>(list: V[], item: V) => (list.includes(item) ? list.filter((other) => other !== item) : [...list, item]);

  return (
    <section className="shell desk-week" aria-labelledby="week-title">
      <h2 id="week-title" className="section-title font-display">
        {t("أسبوعك")}
      </h2>
      <p className="section-lead">{suggested ? t("هذه خطة مقترحة. غيّر أيامها وعدد دروسها كما يناسبك.") : t("إن فاتك يوم، تنتقل دروسه إلى اليوم التالي.")}</p>
      <ol className="week">
        {(today ? week : names.map((day) => ({ day, study: false, lessons: [] }))).map(({ day, study, lessons }) => (
          <li key={day} data-today={day === today} data-past={today !== "" && day < today} aria-current={day === today ? "date" : undefined}>
            <h3 className="font-display">
              {weekdayLabel(day, t.lang)}
              {studied.includes(day) && (
                <span className="week-studied">
                  <Tick />
                  <span className="sr-only">{t("ذاكرت في هذا اليوم")}</span>
                </span>
              )}
            </h3>
            {lessons.length > 0 ? (
              <ul>
                {lessons.map(({ subject, subjectName, lesson, done }) => (
                  <li key={lesson.href} data-done={done}>
                    <Link prefetch={false} href={lesson.href}>
                      <Render name={subject} sizes="40px" />
                      <span>
                        <span className="sr-only">
                          {subjectName}
                          {done && t("، أتممته")}:{" "}
                        </span>
                        <bdi>{lesson.title}</bdi>
                        {done && <Tick />}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{today && (day < today ? "" : study ? t("لا دروس باقية") : t("راحة"))}</p>
            )}
          </li>
        ))}
      </ol>
      <details className="plan-edit">
        <summary>{t("عدّل الخطة")}</summary>
        <div>
          <fieldset>
            <legend>{t("أيام المذاكرة")}</legend>
            <div className="pills">
              {names.map((day) => (
                <label key={day}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={plan.days.includes(weekdayOf(day))}
                    onChange={() => savePlan({ ...plan, days: toggle(plan.days, weekdayOf(day)) })}
                  />
                  {weekdayLabel(day, t.lang)}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("دروس كل يوم")}</legend>
            <div className="pills">
              {[1, 2, 3, 4].map((count) => (
                <label key={count}>
                  <input type="radio" name="per-day" className="sr-only" checked={plan.perDay === count} onChange={() => savePlan({ ...plan, perDay: count })} />
                  {count}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>{t("المواد")}</legend>
            <div className="pills">
              {courses.map(({ subject }) => (
                <label key={subject.id}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={!plan.skip.includes(subject.id)}
                    onChange={() => savePlan({ ...plan, skip: toggle(plan.skip, subject.id) })}
                  />
                  <bdi>{subject.name}</bdi>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </details>
    </section>
  );
}

function Follow({
  report,
  gradeName,
  results,
  practise,
}: {
  report: ReturnType<typeof makeReport>;
  gradeName: string;
  results: { day: string; subject: string; path: string; mode: string; right: number; total: number }[];
  practise: (lesson: string) => string;
}) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const [sure, setSure] = useState(false);
  const student = useAccount()?.role === "student";
  const text = reportText(report, gradeName, t);
  const latest = results
    .filter((result) => result.mode !== "review")
    .slice(-4)
    .reverse();
  const started = report.answered > 0 || report.finished.length > 0;

  return (
    <section className="shell desk-follow" aria-labelledby="report-title">
      <div className="report">
        <h2 id="report-title" className="font-display">
          {t("تقرير المتابعة")}
        </h2>
        <p className="report-period">{t("{name}، {period}", { name: gradeName, period: period(report, t) })}</p>
        {started ? (
          <>
            <dl className="report-facts">
              <div>
                <dt>{t("أيام المذاكرة")}</dt>
                <dd>{t("{days} من 7", { days: report.days })}</dd>
              </div>
              <div>
                <dt>{t("الإجابات الصحيحة")}</dt>
                <dd>{t("{right} من {answered}", { right: report.right, answered: report.answered })}</dd>
              </div>
              <div>
                <dt>{t("دروس أتممتها")}</dt>
                <dd>{report.finished.length}</dd>
              </div>
            </dl>
            <div className="report-actions">
              <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" className="button button-blue">
                {t("أرسله على واتساب")}
              </a>
              <button
                type="button"
                className="button button-quiet"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(text);
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                {copied ? t("نُسخ التقرير") : t("انسخ")}
              </button>
              <button type="button" className="button button-quiet" onClick={() => window.print()}>
                {t("اطبع")}
              </button>
              <span role="status" className="sr-only">
                {copied && t("نُسخ التقرير")}
              </span>
            </div>
          </>
        ) : (
          <p className="report-empty">{t("يبدأ التقرير مع أول اختبار تحلّه، ثم ترسله إلى ولي أمرك بضغطة واحدة.")}</p>
        )}
      </div>
      <div className="follow-side">
        {report.weak.length > 0 && (
          <div>
            <h3 className="font-display">{t("تحتاج إلى مراجعة")}</h3>
            <ul className="follow-list">
              {report.weak.map((item) => (
                <li key={item.href}>
                  <Link prefetch={false} href={practise(item.href)}>
                    <span>
                      <strong>
                        <bdi>{item.title}</bdi>
                      </strong>
                      <span>
                        <bdi>{item.subject}</bdi>
                      </span>
                    </span>
                    <span>{t("{right} من {total}", { right: item.right, total: item.total })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {latest.length > 0 && (
          <div>
            <h3 className="font-display">{t("آخر اختباراتك")}</h3>
            <ul className="follow-list">
              {latest.map((result, i) => (
                <li key={i}>
                  <Link prefetch={false} href={result.path.startsWith("/skills/") ? result.path : `${result.path}/exam`}>
                    <span>
                      <strong>
                        <bdi>{resultName(result, t)}</bdi>
                      </strong>
                      <span>{t("{name}، {period}", { name: result.mode === "exam" ? t("امتحان") : t("تدريب"), period: dayLabel(result.day, t.lang) })}</span>
                    </span>
                    <span>{t("{right} من {total}", { right: result.right, total: result.total })}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="follow-data">
          <p>{student ? t("كل ما في مكتبك محفوظ في حسابك.") : t("كل ما في مكتبك محفوظ على هذا الجهاز وحده.")}</p>
          {sure ? (
            <p role="alert">
              {student ? t("ستُمسح خطتك ونتائجك وعلامات الدروس، من حسابك ومن كل أجهزتك.") : t("ستُمسح خطتك ونتائجك وعلامات الدروس.")}{" "}
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  forgetEverything();
                  setSure(false);
                }}
              >
                {t("نعم، امسحها")}
              </button>{" "}
              <button type="button" className="text-link" onClick={() => setSure(false)}>
                {t("احتفظ بها")}
              </button>
            </p>
          ) : (
            <button type="button" className="text-link" onClick={() => setSure(true)}>
              {t("امسح بياناتي")}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
