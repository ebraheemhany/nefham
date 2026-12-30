"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { courseToCopy, publishCourse, removeCourse, saveCourse } from "@/app/[lang]/admin/actions";
import { useConfirm } from "@/components/site/confirm";
import { CountryPick, GradePick } from "@/components/site/school-picks";
import { countries, type CountryId } from "@/data/curriculum";
import { count, lessonForms, unitForms, type CourseParams } from "@/lib/course";
import { LIMITS, newLesson, nextLessonKey, nextUnitKey, type CourseDoc, type UnitDoc } from "@/lib/course-doc";
import { addOutline } from "@/lib/paste";
import { subjectPath } from "@/lib/site";

type Props = {
  params: CourseParams;
  terms: number;
  /** Null when nobody has worked on this subject yet. */
  stored: { doc: CourseDoc; published: boolean; version: number } | null;
  sample: CourseDoc;
  /** Questions of each lesson: published, and still drafts. */
  asked: Record<string, { live: number; drafts: number }>;
};

const move = <T,>(list: T[], from: number, by: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(from + by, 0, item);
  return next;
};
const Arrow = ({ up }: { up?: boolean }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={up ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
  </svg>
);
const Bin = () => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5" />
  </svg>
);

export function CourseEditor({ params, terms, stored, sample, asked }: Props) {
  const [doc, setDoc] = useState(stored?.doc ?? null);
  const [version, setVersion] = useState(stored?.version ?? 0);
  const [published, setLive] = useState(stored?.published ?? false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, start] = useTransition();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (next: CourseDoc) => {
    setDoc(next);
    setDirty(true);
    setMessage(null);
  };
  /** One request at a time, with the same words when the connection drops. */
  const run = (work: () => Promise<string | null>, done?: string) =>
    start(async () => {
      const problem = await work().catch(() => "لا يوجد اتصال. لم يُحفظ شيء، وما كتبته ما زال هنا.");
      setMessage(problem ? { text: problem, bad: true } : done ? { text: done } : null);
    });

  if (!doc) return <Start params={params} sample={sample} onStart={(first) => change(first)} />;

  const editUnit = (key: number, part: Partial<UnitDoc>) => change({ ...doc, units: doc.units.map((unit) => (unit.key === key ? { ...unit, ...part } : unit)) });
  const lessons = doc.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const blank = doc.units.some((unit) => !unit.title.trim() || unit.lessons.some((lesson) => !lesson.title.trim()));
  const save = async () => {
    if (blank) return "بقي عنوان فارغ. اكتبه أو احذف سطره.";
    const reply = await saveCourse(params, doc, version);
    if (!reply.ok) return reply.message;
    setVersion(reply.version);
    setDoc(reply.doc);
    setDirty(false);
    return null;
  };

  return (
    <>
      <div className="save-bar">
        <p>
          <strong>{published ? "منشورة" : "مسودة"}</strong>
          <span>
            {count(doc.units.length, unitForms)}، {lessons === 0 ? "بلا دروس" : count(lessons, lessonForms)}
          </span>
        </p>
        <p role="status" data-bad={message?.bad ?? false}>
          {message?.text ?? (dirty ? "تعديلات لم تُحفظ" : "")}
        </p>
        <div>
          <button
            type="button"
            className="button button-small button-blue"
            disabled={busy || !dirty}
            onClick={() => run(save, published ? "حُفظت، وظهرت في الموقع." : "حُفظت المسودة.")}
          >
            {busy ? "لحظة…" : "احفظ"}
          </button>
          {!published ? (
            <button
              type="button"
              className="button button-small button-sun"
              disabled={busy || lessons === 0}
              onClick={() =>
                run(async () => {
                  if (dirty) {
                    const problem = await save();
                    if (problem) return problem;
                  }
                  const reply = await publishCourse(params, true);
                  if (!reply.ok) return reply.message;
                  setVersion(reply.version);
                  setLive(true);
                  return null;
                }, "نُشرت، وحلّت محل المنهج التجريبي في الموقع.")
              }
            >
              انشر
            </button>
          ) : (
            <Link href={subjectPath(params.country, params.grade, params.subject)} className="button button-small button-quiet" target="_blank">
              شاهد الصفحة
            </Link>
          )}
        </div>
      </div>

      {Array.from({ length: terms }, (_, t) => t + 1).map((term) => {
        const units = doc.units.filter((unit) => unit.term === term || (term === terms && unit.term > terms));
        return (
          <section key={term} className="edit-term" aria-label={terms > 1 ? `الفصل الدراسي ${term}` : "الوحدات"}>
            {terms > 1 && <h2 className="font-display">الفصل الدراسي {["الأول", "الثاني", "الثالث"][term - 1]}</h2>}
            {units.map((unit, u) => (
              <UnitCard
                key={unit.key}
                unit={unit}
                number={doc.units.filter((item) => item.term < term).length + u + 1}
                terms={terms}
                asked={asked}
                // Only saved lessons have a page of their own.
                open={(key) => (dirty || version === 0 ? null : `/admin/courses/${params.country}/${params.grade}/${params.subject}/${key}`)}
                onChange={(part) => editUnit(unit.key, part)}
                onAdd={(titles) => {
                  let next = doc;
                  for (const title of titles) {
                    const at = next.units.find((item) => item.key === unit.key)!;
                    if (at.lessons.length >= LIMITS.lessons) break;
                    const lesson = newLesson(nextLessonKey(next, unit.key), title.slice(0, LIMITS.title));
                    next = { ...next, units: next.units.map((item) => (item.key === unit.key ? { ...item, lessons: [...item.lessons, lesson] } : item)) };
                  }
                  change(next);
                }}
                onDrop={(key) =>
                  change({ gone: [...doc.gone, key], units: doc.units.map((item) => ({ ...item, lessons: item.lessons.filter((lesson) => lesson.key !== key) })) })
                }
                onRemove={() => change({ gone: [...doc.gone, ...unit.lessons.map((lesson) => lesson.key)], units: doc.units.filter((item) => item.key !== unit.key) })}
                onMove={
                  units.length > 1
                    ? (by) => {
                        const target = units[u + by];
                        if (!target) return;
                        const from = doc.units.indexOf(unit);
                        change({ ...doc, units: move(doc.units, from, doc.units.indexOf(target) - from) });
                      }
                    : undefined
                }
                first={u === 0}
                last={u === units.length - 1}
              />
            ))}
            <button
              type="button"
              className="button button-quiet"
              disabled={doc.units.length >= LIMITS.units}
              onClick={() => change({ ...doc, units: [...doc.units, { key: nextUnitKey(doc), term, title: "", lessons: [] }] })}
            >
              أضف وحدة
            </button>
          </section>
        );
      })}

      <Paste
        terms={terms}
        onAdd={(text, term) => {
          const added = addOutline(doc, text, term);
          if (added.units + added.lessons > 0) change(added.doc);
          return added;
        }}
      />

      <section className="admin-danger" aria-label="إيقاف أو حذف">
        {published && (
          <button
            type="button"
            className="text-link"
            disabled={busy}
            onClick={() =>
              run(async () => {
                const reply = await publishCourse(params, false);
                if (!reply.ok) return reply.message;
                setVersion(reply.version);
                setLive(false);
                return null;
              }, "توقّف النشر، وعاد المنهج التجريبي إلى الموقع.")
            }
          >
            أوقف النشر
          </button>
        )}
        {version > 0 &&
          (asking ? (
            <p role="alert">
              يُحذف ترتيب المادة وكل أسئلتها، ويعود المنهج التجريبي.{" "}
              <button
                type="button"
                className="text-link"
                disabled={busy}
                onClick={() =>
                  run(async () => {
                    const reply = await removeCourse(params);
                    if (!reply.ok) return reply.message;
                    setDoc(null);
                    setVersion(0);
                    setLive(false);
                    setDirty(false);
                    setAsking(false);
                    return null;
                  })
                }
              >
                نعم، احذفها
              </button>{" "}
              <button type="button" className="text-link" onClick={() => setAsking(false)}>
                احتفظ بها
              </button>
            </p>
          ) : (
            <button type="button" className="text-link" onClick={() => setAsking(true)}>
              احذف المادة
            </button>
          ))}
      </section>
    </>
  );
}

function UnitCard({
  unit,
  number,
  terms,
  asked,
  open,
  onChange,
  onAdd,
  onDrop,
  onRemove,
  onMove,
  first,
  last,
}: {
  unit: UnitDoc;
  number: number;
  terms: number;
  asked: Props["asked"];
  open: (key: string) => string | null;
  onChange: (part: Partial<UnitDoc>) => void;
  onAdd: (titles: string[]) => void;
  onDrop: (key: string) => void;
  onRemove: () => void;
  onMove?: (by: 1 | -1) => void;
  first: boolean;
  last: boolean;
}) {
  const [adding, setAdding] = useState("");
  const { ask, confirm } = useConfirm();
  const title = useRef<HTMLInputElement>(null);
  // A new unit begins with its name.
  useEffect(() => {
    if (!unit.title && unit.lessons.length === 0) title.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const add = () => {
    const titles = adding
      .split(/\n+/)
      .map((line) => line.replace(/^[-•*]\s+/, "").trim())
      .filter(Boolean);
    if (titles.length === 0) return;
    onAdd(titles);
    setAdding("");
  };

  return (
    <article className="edit-unit">
      {confirm}
      <header>
        <Image src={`/numerals/${Math.min(number, 12)}.webp`} alt="" width={320} height={320} sizes="64px" />
        <input
          ref={title}
          className="edit-title font-display"
          aria-label={`عنوان الوحدة ${number}`}
          placeholder="عنوان الوحدة"
          maxLength={LIMITS.title}
          value={unit.title}
          onChange={(event) => onChange({ title: event.target.value })}
        />
        <div className="edit-tools">
          {terms > 1 && (
            <div role="group" aria-label="الفصل الدراسي" className="edit-terms">
              {Array.from({ length: terms }, (_, t) => t + 1).map((term) => (
                <button key={term} type="button" aria-pressed={unit.term === term} aria-label={`الفصل ${term}`} onClick={() => onChange({ term })}>
                  {term}
                </button>
              ))}
            </div>
          )}
          {onMove && (
            <>
              <button type="button" className="tool" aria-label="ارفع الوحدة" disabled={first} onClick={() => onMove(-1)}>
                <Arrow up />
              </button>
              <button type="button" className="tool" aria-label="أنزل الوحدة" disabled={last} onClick={() => onMove(1)}>
                <Arrow />
              </button>
            </>
          )}
          <button
            type="button"
            className="tool tool-bin"
            aria-label={`احذف الوحدة ${number}`}
            onClick={async () =>
              (unit.lessons.length === 0 || (await ask(`تُحذف الوحدة وفيها ${count(unit.lessons.length, lessonForms)}. هل تحذفها؟`, "احذف الوحدة"))) && onRemove()
            }
          >
            <Bin />
          </button>
        </div>
      </header>
      <ol>
        {unit.lessons.map((lesson, l) => {
          const link = open(lesson.key);
          const questions = asked[lesson.key];
          return (
            <li key={lesson.key}>
              <span className="mark font-display">{l + 1}</span>
              <input
                aria-label={`عنوان الدرس ${l + 1}`}
                maxLength={LIMITS.title}
                value={lesson.title}
                onChange={(event) => onChange({ lessons: unit.lessons.map((item) => (item.key === lesson.key ? { ...item, title: event.target.value } : item)) })}
              />
              <span className="edit-has">
                {(lesson.youtube || lesson.content) && <b data-kind="video">فيديو</b>}
                {questions?.live ? <b data-kind="live">{questions.live} س</b> : lesson.bank && <b data-kind="sample">أسئلة تجريبية</b>}
                {questions?.drafts ? <b data-kind="draft">{questions.drafts} تنتظر</b> : null}
              </span>
              {link ? (
                <Link href={link} className="text-link">
                  المحتوى<span className="sr-only">: {lesson.title}</span>
                </Link>
              ) : (
                <span className="edit-wait">احفظ أولًا</span>
              )}
              <button
                type="button"
                className="tool"
                aria-label={`ارفع الدرس ${l + 1}`}
                disabled={l === 0}
                onClick={() => onChange({ lessons: move(unit.lessons, l, -1) })}
              >
                <Arrow up />
              </button>
              <button
                type="button"
                className="tool"
                aria-label={`أنزل الدرس ${l + 1}`}
                disabled={l === unit.lessons.length - 1}
                onClick={() => onChange({ lessons: move(unit.lessons, l, 1) })}
              >
                <Arrow />
              </button>
              <button
                type="button"
                className="tool tool-bin"
                aria-label={`احذف الدرس ${l + 1}`}
                onClick={async () => ((!questions && !lesson.youtube) || (await ask("يُحذف الدرس ومعه أسئلته. هل تحذفه؟", "احذف الدرس"))) && onDrop(lesson.key)}
              >
                <Bin />
              </button>
            </li>
          );
        })}
      </ol>
      <div className="edit-add">
        <textarea
          rows={adding.includes("\n") ? 4 : 1}
          aria-label={`دروس جديدة في الوحدة ${number}`}
          placeholder="اكتب درسًا، أو الصق عدة دروس، كل درس في سطر"
          value={adding}
          onChange={(event) => setAdding(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !adding.includes("\n")) {
              event.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="button button-small button-quiet" disabled={!adding.trim() || unit.lessons.length >= LIMITS.lessons} onClick={add}>
          أضف
        </button>
      </div>
    </article>
  );
}

function Paste({ terms, onAdd }: { terms: number; onAdd: (text: string, term: number) => { units: number; lessons: number; left: number } }) {
  const [text, setText] = useState("");
  const [term, setTerm] = useState(1);
  const [done, setDone] = useState("");
  return (
    <details className="admin-card admin-paste">
      <summary>الصق منهجًا كاملًا من Excel</summary>
      <p>عمودان: الوحدة ثم الدرس. أو قائمة عادية، يبدأ فيها سطر الوحدة بعلامة # وتحتها دروسها.</p>
      <textarea
        rows={7}
        aria-label="المنهج"
        placeholder={"# الكسور\nمعنى الكسر\nالكسور المتكافئة\n# الأعداد الكبيرة\nالقيمة المكانية"}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="admin-row">
        {terms > 1 && (
          <div role="group" aria-label="أضفه إلى الفصل" className="edit-terms">
            <span>الفصل</span>
            {Array.from({ length: terms }, (_, t) => t + 1).map((item) => (
              <button key={item} type="button" aria-pressed={term === item} onClick={() => setTerm(item)}>
                {item}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          className="button button-small button-blue"
          disabled={!text.trim()}
          onClick={() => {
            const { units, lessons, left } = onAdd(text, term);
            setDone(
              units + lessons === 0
                ? "لم نجد وحدات أو دروسًا فيما لصقته."
                : `أُضيفت ${[units && count(units, unitForms), lessons && count(lessons, lessonForms)].filter(Boolean).join(" و")}.${left ? ` بقي ${left} سطرًا فوق الحد المسموح.` : ""} راجعها ثم احفظ.`,
            );
            if (units + lessons > 0) setText("");
          }}
        >
          أضف إلى المادة
        </button>
        <p role="status">{done}</p>
      </div>
    </details>
  );
}

function Start({ params, sample, onStart }: { params: CourseParams; sample: CourseDoc; onStart: (doc: CourseDoc) => void }) {
  const [country, setCountry] = useState(params.country as CountryId);
  const [grade, setGrade] = useState(params.grade);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  const from = countries.find((item) => item.id === country) ?? countries[0];
  const slug = from.grades.some((item) => item.slug === grade) ? grade : from.grades[0].slug;
  const teaches = from.grades.find((item) => item.slug === slug)?.subjects.some((item) => item.id === params.subject);

  return (
    <div className="admin-card admin-start">
      <h2 className="font-display">هذه المادة تعرض المنهج التجريبي</h2>
      <p>ابدأ مسودة. لا يتغيّر شيء في الموقع حتى تنشرها.</p>
      <div className="admin-row">
        <button type="button" className="button button-blue" onClick={() => onStart(sample)}>
          عدّل على التجريبي
        </button>
        <button type="button" className="button button-quiet" onClick={() => onStart({ units: [], gone: [] })}>
          ابدأ من الصفر
        </button>
      </div>
      <h3>أو انسخ المادة نفسها من صف آخر</h3>
      <div className="admin-row">
        <CountryPick value={country} onChange={setCountry} />
        <GradePick country={from} value={slug} onChange={setGrade} />
        <button
          type="button"
          className="button button-quiet"
          disabled={busy || !teaches || (country === params.country && slug === params.grade)}
          onClick={() =>
            start(async () => {
              const reply = await courseToCopy({ country, grade: slug, subject: params.subject }).catch(() => null);
              if (reply?.ok) onStart({ ...reply.doc, gone: [] });
              else setMessage(reply?.message ?? "لا يوجد اتصال. حاول مرة أخرى.");
            })
          }
        >
          انسخ
        </button>
      </div>
      <p role="alert" className="admin-error">
        {message || (!teaches && "هذا الصف لا يدرس المادة.")}
      </p>
    </div>
  );
}
