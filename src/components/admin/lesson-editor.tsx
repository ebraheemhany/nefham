"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { importQuestions, publishAllQuestions, removeQuestion, reviewSamples, saveLesson, saveQuestion } from "@/app/[lang]/admin/actions";
import { QuizLine } from "@/components/quiz/line";
import { useConfirm } from "@/components/site/confirm";
import { count, questionForms, type CourseParams } from "@/lib/course";
import { LIMITS, readLine, youtubeId, type LessonDoc, type RawQuestion } from "@/lib/course-doc";
import { readQuestions } from "@/lib/paste";

type Stored = { id: string; question: RawQuestion; live: boolean };
type Props = {
  params: CourseParams;
  lesson: LessonDoc;
  version: number;
  published: boolean;
  href: string;
  /** What the sample questions of this lesson are about. Null when it has none. */
  sample: { name: string; about: string; generated: boolean; written: number } | null;
  questions: Stored[];
};
const EMPTY: RawQuestion = { prompt: "", options: ["", "", "", ""], why: "", ltr: false };
const OFFLINE = "لا يوجد اتصال. لم يُحفظ شيء، وما كتبته ما زال هنا.";

export function LessonEditor({ params, lesson, version: opened, published, href, sample, questions: found }: Props) {
  const [form, setForm] = useState({
    title: lesson.title,
    youtube: lesson.youtube ? `https://youtu.be/${lesson.youtube}` : "",
    notes: lesson.notes,
    bank: lesson.bank,
    content: lesson.content,
  });
  const [version, setVersion] = useState(opened);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, start] = useTransition();
  const [questions, setQuestions] = useState(found);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const { ask: sure, confirm } = useConfirm();
  const video = youtubeId(form.youtube);
  const drafts = questions.filter((item) => !item.live).length;

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const change = (part: Partial<typeof form>) => {
    setForm({ ...form, ...part });
    setDirty(true);
    setMessage(null);
  };
  async function store(next: typeof form) {
    const reply = await saveLesson(params, lesson.key, { ...next, youtube: next.youtube.trim() || null }, version).catch(() => ({
      ok: false as const,
      message: OFFLINE,
    }));
    if (!reply.ok) return setMessage({ text: reply.message, bad: true });
    setVersion(reply.version);
    setDirty(false);
    setMessage({ text: published ? "حُفظ، وظهر في الموقع." : "حُفظ في المسودة." });
  }
  /** Every change to the questions answers with the list as it now stands. */
  const ask = (work: () => Promise<{ ok: true; questions: Stored[] } | { ok: false; message: string }>, done?: string) =>
    new Promise<boolean>((finish) =>
      start(async () => {
        const reply = await work().catch(() => ({ ok: false as const, message: OFFLINE }));
        if (reply.ok) setQuestions(reply.questions);
        setMessage(reply.ok ? (done ? { text: done } : null) : { text: reply.message, bad: true });
        finish(reply.ok);
      }),
    );

  return (
    <>
      {confirm}
      <div className="save-bar">
        <p>
          <strong>{form.title || "درس بلا عنوان"}</strong>
        </p>
        <p role="status" data-bad={message?.bad ?? false}>
          {message?.text ?? (dirty ? "تعديلات لم تُحفظ" : "")}
        </p>
        <div>
          <button type="button" className="button button-small button-blue" disabled={busy || !dirty} onClick={() => start(() => store(form))}>
            {busy ? "لحظة…" : "احفظ"}
          </button>
          {published && (
            <Link href={href} className="button button-small button-quiet" target="_blank">
              شاهد الدرس
            </Link>
          )}
        </div>
      </div>

      <section className="admin-card edit-lesson" aria-label="الدرس">
        <label>
          <span>عنوان الدرس</span>
          <input maxLength={LIMITS.title} value={form.title} onChange={(event) => change({ title: event.target.value })} />
        </label>
        {form.content ? (
          <div className="admin-note">
            <p>لهذا الدرس شرح تفاعلي مصمم خصيصًا له: فيديو وتمارين وخلاصة.</p>
            <button type="button" className="text-link" onClick={() => change({ content: null })}>
              استبدل به فيديو من يوتيوب
            </button>
          </div>
        ) : (
          <div className="edit-video">
            <label>
              <span>رابط الفيديو على يوتيوب</span>
              <input
                dir="ltr"
                inputMode="url"
                placeholder="https://youtu.be/…"
                value={form.youtube}
                aria-invalid={Boolean(form.youtube.trim()) && !video}
                onChange={(event) => change({ youtube: event.target.value })}
              />
              {form.youtube.trim() && !video && <span className="admin-error">هذا ليس رابط فيديو على يوتيوب.</span>}
            </label>
            {video && (
              <a href={`https://www.youtube.com/watch?v=${video}`} target="_blank" rel="noreferrer" className="video-shot">
                {/* eslint-disable-next-line @next/next/no-img-element -- only the team sees it, straight from YouTube */}
                <img src={`https://i.ytimg.com/vi/${video}/mqdefault.jpg`} alt="صورة الفيديو كما تظهر على يوتيوب" width={320} height={180} />
                <span>افتحه للتأكد</span>
              </a>
            )}
          </div>
        )}
        <label>
          <span>
            خلاصة الدرس <small>كل سطر يظهر على سطر في الكرّاسة</small>
          </span>
          <textarea rows={5} maxLength={LIMITS.notes} value={form.notes} onChange={(event) => change({ notes: event.target.value })} />
        </label>
      </section>

      <section className="admin-questions" aria-labelledby="questions-title">
        <div className="admin-row">
          <h2 id="questions-title" className="font-display">
            أسئلة الدرس
          </h2>
          <button type="button" className="button button-small button-blue" disabled={editing === "new"} onClick={() => setEditing("new")}>
            أضف سؤالًا
          </button>
        </div>

        {sample && (
          <div className="admin-card admin-note">
            <label className="switch">
              <input
                type="checkbox"
                checked={form.bank !== null}
                onChange={(event) => {
                  const next = { ...form, bank: event.target.checked ? sample.name : null };
                  setForm(next);
                  start(() => store(next));
                }}
                disabled={busy}
              />
              <i aria-hidden />
              <span>
                <strong>استعمل الأسئلة التجريبية</strong>
                <span>
                  عن «{sample.about}».{" "}
                  {sample.generated ? "يولّدها الموقع بأرقام جديدة كل مرة، ويحسب إجاباتها." : `عددها ${count(sample.written, questionForms)}، ولم يراجعها معلّم بعد.`}
                </span>
              </span>
            </label>
            {sample.written > 0 && form.bank !== null && (
              <button
                type="button"
                className="text-link"
                disabled={busy}
                onClick={() => ask(() => reviewSamples(params, lesson.key, sample.name), "نُسخت مسودات. صحّحها، ثم انشرها وأوقف التجريبية.")}
              >
                انسخها إلى أسئلتك لتراجعها
              </button>
            )}
          </div>
        )}

        {editing === "new" && (
          <QuestionForm
            start={EMPTY}
            live
            busy={busy}
            onCancel={() => setEditing(null)}
            onSave={async (raw, live) => (await ask(() => saveQuestion(params, lesson.key, null, raw, live))) && setEditing(null)}
          />
        )}

        {drafts > 0 && (
          <div className="admin-row admin-drafts">
            <p>{count(drafts, questionForms)} لا يراها الطلاب بعد.</p>
            <button
              type="button"
              className="button button-small button-sun"
              disabled={busy}
              onClick={() => ask(() => publishAllQuestions(params, lesson.key), "نُشرت كل أسئلتك.")}
            >
              انشرها كلها
            </button>
          </div>
        )}

        {questions.length === 0 && editing !== "new" ? (
          <p className="admin-empty">لم تكتب أسئلة لهذا الدرس بعد. أضف سؤالًا، أو الصق عدة أسئلة من Excel.</p>
        ) : (
          <ol className="question-list">
            {questions.map((item, i) =>
              editing === item.id ? (
                <li key={item.id}>
                  <QuestionForm
                    start={item.question}
                    live={item.live}
                    busy={busy}
                    onCancel={() => setEditing(null)}
                    onSave={async (raw, live) => (await ask(() => saveQuestion(params, lesson.key, item.id, raw, live))) && setEditing(null)}
                  />
                </li>
              ) : (
                <li key={item.id} className="admin-card question" data-live={item.live}>
                  <QuestionView question={item.question} />
                  <div className="admin-row">
                    <span className="question-state">{item.live ? "منشور" : "مسودة"}</span>
                    {!item.live && (
                      <button
                        type="button"
                        className="button button-small button-quiet"
                        disabled={busy}
                        onClick={() => ask(() => saveQuestion(params, lesson.key, item.id, item.question, true))}
                      >
                        انشره
                      </button>
                    )}
                    <button type="button" className="text-link" onClick={() => setEditing(item.id)}>
                      عدّل<span className="sr-only"> السؤال {i + 1}</span>
                    </button>
                    <button
                      type="button"
                      className="text-link"
                      disabled={busy}
                      onClick={async () => (await sure("يُحذف السؤال نهائيًا. هل تحذفه؟", "احذف السؤال")) && ask(() => removeQuestion(params, lesson.key, item.id))}
                    >
                      احذف<span className="sr-only"> السؤال {i + 1}</span>
                    </button>
                  </div>
                </li>
              ),
            )}
          </ol>
        )}

        <PasteQuestions busy={busy} onAdd={(raws, live) => ask(() => importQuestions(params, lesson.key, raws, live), `أُضيفت ${count(raws.length, questionForms)}.`)} />
      </section>
    </>
  );
}

function QuestionView({ question }: { question: RawQuestion }) {
  return (
    <div className="question-view" dir={question.ltr ? "ltr" : "rtl"}>
      <p className="font-display">
        <QuizLine line={readLine(question.prompt)} />
      </p>
      <ul>
        {question.options.filter(Boolean).map((option, i) => (
          <li key={i} data-right={i === 0}>
            <QuizLine line={readLine(option)} />
            {i === 0 && <span className="sr-only"> (الإجابة الصحيحة)</span>}
          </li>
        ))}
      </ul>
      {question.why && (
        <p>
          <QuizLine line={readLine(question.why)} />
        </p>
      )}
    </div>
  );
}

function QuestionForm({
  start,
  live,
  busy,
  onSave,
  onCancel,
}: {
  start: RawQuestion;
  live: boolean;
  busy: boolean;
  onSave: (raw: RawQuestion, live: boolean) => void;
  onCancel: () => void;
}) {
  const [raw, setRaw] = useState<RawQuestion>({ ...start, options: [...start.options, "", "", "", ""].slice(0, Math.max(4, start.options.length)) });
  const [problem, setProblem] = useState("");
  const prompt = useRef<HTMLTextAreaElement>(null);
  /** The field written in last, for the buttons that insert maths. */
  const target = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  useEffect(() => prompt.current?.focus(), []);

  /** Puts a pattern where the cursor is, and selects the part to fill in. */
  function insert(text: string, from: number, to: number) {
    const field = target.current ?? prompt.current;
    if (!field) return;
    const at = field.selectionStart ?? field.value.length;
    field.setRangeText(text, at, field.selectionEnd ?? at, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    field.focus();
    field.setSelectionRange(at + from, at + to);
  }
  function save(asLive: boolean) {
    const options = raw.options.map((option) => option.trim());
    if (!raw.prompt.trim()) return setProblem("اكتب السؤال.");
    if (!options[0]) return setProblem("اكتب الإجابة الصحيحة في الخانة الأولى.");
    if (new Set(options.filter(Boolean)).size < 2) return setProblem("اكتب إجابة خاطئة واحدة على الأقل، تختلف عن الصحيحة.");
    if (new Set(options.filter(Boolean)).size < options.filter(Boolean).length) return setProblem("إجابتان متطابقتان. غيّر إحداهما.");
    setProblem("");
    onSave({ ...raw, options }, asLive);
  }
  const focus = (event: { currentTarget: HTMLTextAreaElement | HTMLInputElement }) => {
    target.current = event.currentTarget;
  };

  return (
    <form
      className="admin-card question-form"
      onSubmit={(event) => {
        event.preventDefault();
        save(live);
      }}
    >
      <div>
        <label>
          <span>السؤال</span>
          <textarea
            ref={prompt}
            rows={3}
            dir="auto"
            maxLength={LIMITS.question}
            value={raw.prompt}
            onFocus={focus}
            onChange={(event) => setRaw({ ...raw, prompt: event.target.value })}
          />
        </label>
        <div className="admin-row question-tools">
          <button type="button" className="button button-small button-quiet" onClick={() => insert("{1/2}", 1, 2)}>
            كسر
          </button>
          <button type="button" className="button button-small button-quiet" onClick={() => insert("[7 × 8 = ؟]", 1, 10)}>
            عملية حسابية
          </button>
          <label className="switch">
            <input type="checkbox" checked={raw.ltr} onChange={(event) => setRaw({ ...raw, ltr: event.target.checked })} />
            <i aria-hidden />
            <span>سؤال بالإنجليزية</span>
          </label>
        </div>
        <fieldset>
          <legend>الإجابات. الموقع يخلط ترتيبها.</legend>
          {raw.options.map((option, i) => (
            <label key={i} data-right={i === 0}>
              <span>{i === 0 ? "الصحيحة" : `خاطئة ${i}`}</span>
              <input
                dir="auto"
                maxLength={LIMITS.question}
                value={option}
                onFocus={focus}
                onChange={(event) => setRaw({ ...raw, options: raw.options.map((item, k) => (k === i ? event.target.value : item)) })}
              />
            </label>
          ))}
        </fieldset>
        <label>
          <span>
            لماذا هذه هي الإجابة؟ <small>يراه الطالب بعد الحل</small>
          </span>
          <textarea rows={2} dir="auto" maxLength={LIMITS.question} value={raw.why} onFocus={focus} onChange={(event) => setRaw({ ...raw, why: event.target.value })} />
        </label>
        <p role="alert" className="admin-error">
          {problem}
        </p>
        <div className="admin-row">
          <button type="button" className="button button-blue" disabled={busy} onClick={() => save(true)}>
            احفظ وانشر
          </button>
          <button type="button" className="button button-quiet" disabled={busy} onClick={() => save(false)}>
            احفظ مسودة
          </button>
          <button type="button" className="text-link" onClick={onCancel}>
            ألغِ
          </button>
        </div>
      </div>
      <aside aria-label="كما يراه الطالب">
        <h3>كما يراه الطالب</h3>
        {raw.prompt.trim() ? <QuestionView question={raw} /> : <p className="admin-empty">اكتب السؤال ليظهر هنا.</p>}
      </aside>
    </form>
  );
}

function PasteQuestions({ busy, onAdd }: { busy: boolean; onAdd: (raws: RawQuestion[], live: boolean) => Promise<boolean> }) {
  const [text, setText] = useState("");
  const { questions, bad } = readQuestions(text);
  const add = async (live: boolean) => (await onAdd(questions, live)) && setText("");
  return (
    <details className="admin-card admin-paste">
      <summary>الصق أسئلة من Excel</summary>
      <p>كل سؤال في صف، والأعمدة بهذا الترتيب: السؤال، الإجابة الصحيحة، ثلاث إجابات خاطئة، ثم الشرح.</p>
      <textarea rows={6} aria-label="الأسئلة" value={text} onChange={(event) => setText(event.target.value)} />
      {text.trim() && (
        <p role="status">
          {questions.length > 0 ? `وجدنا ${count(questions.length, questionForms)}.` : "لم نجد سؤالًا مكتملًا."}{" "}
          {bad.length > 0 && `صفوف ناقصة لن تُضاف: ${bad.slice(0, 12).join("، ")}${bad.length > 12 ? "، وغيرها" : ""}.`}
        </p>
      )}
      {questions.length > 0 && (
        <>
          <QuestionView question={questions[0]} />
          <div className="admin-row">
            <button type="button" className="button button-small button-blue" disabled={busy} onClick={() => add(false)}>
              أضفها مسودات
            </button>
            <button type="button" className="button button-small button-quiet" disabled={busy} onClick={() => add(true)}>
              أضفها وانشرها
            </button>
          </div>
        </>
      )}
    </details>
  );
}
