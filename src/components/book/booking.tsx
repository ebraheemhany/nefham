"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { sendBooking } from "@/app/book/actions";
import { Render } from "@/components/home/render";
import { Stars } from "@/components/site/stars";
import { countries, type CountryId, type Grade, type SubjectArt } from "@/data/curriculum";
import {
  bookingErrors, fullPhone, hourLabel, isCountry, lessonChoices, needs, NOTE_LIMIT, places,
  type BookingErrors, type BookingField, type BookingRequest, type NeedId,
} from "@/lib/booking";
import { dayLabel } from "@/lib/dates";
import { subjectPath } from "@/lib/site";
import { ClassScene } from "./class-scene";
import { DayPicker } from "./day-picker";
import { SkyDial } from "./sky-dial";

type Lesson = { country: CountryId; grade: string; subject: SubjectArt; lesson: string };
const START: Lesson = { country: "eg", grade: "6", subject: "math", lesson: "" };

/** Fills the gaps in a choice, and keeps the subject when the new grade teaches it too. */
function settle(choice: Lesson) {
  const country = countries.find((c) => c.id === choice.country) ?? countries[0];
  const grade = country.grades.find((g) => g.slug === choice.grade) ?? country.grades[5] ?? country.grades[0];
  const subject = grade.subjects.find((s) => s.id === choice.subject) ?? grade.subjects.find((s) => s.id === "math") ?? grade.subjects[0];
  const units = lessonChoices(subject.id, grade.level);
  const lesson = units.flatMap((unit) => unit.lessons).find((l) => l.id === choice.lesson);
  return { country, grade, subject, units, lesson };
}

function fromAddress(query: string): Lesson {
  const params = new URLSearchParams(query);
  const country = params.get("country");
  if (!isCountry(country)) return START;
  return { country, grade: params.get("grade") ?? "", subject: (params.get("subject") ?? "math") as SubjectArt, lesson: params.get("lesson") ?? "" };
}

/** Reads the lesson the visitor came from. Alone in its Suspense boundary, so the page itself stays static. */
function Address({ onRead }: { onRead: (query: string) => void }) {
  const query = useSearchParams().toString();
  useLayoutEffect(() => onRead(query), [query, onRead]);
  return null;
}

/** The light outside at that hour. */
const phaseOf = (hour: number) => (hour <= 16 ? "day" : hour === 17 ? "golden" : hour === 18 ? "sunset" : hour === 19 ? "dusk" : "night");

const stagesOf = (grades: Grade[]) => {
  const stages: { label?: string; grades: Grade[] }[] = [];
  for (const grade of grades) {
    if (grade.stage || stages.length === 0) stages.push({ label: grade.stage, grades: [] });
    stages[stages.length - 1].grades.push(grade);
  }
  return stages;
};

function FieldError({ field, errors }: { field: BookingField; errors: BookingErrors }) {
  return errors[field] ? (
    <p id={`error-${field}`} className="field-error">
      <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
        <circle cx="12" cy="12" r="9.5" />
        <path d="M12 7v6M12 16.6v.1" />
      </svg>
      {errors[field]}
    </p>
  ) : null;
}

export function Booking({ footer }: { footer: ReactNode }) {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Lesson | null>(null);
  const [need, setNeed] = useState<NeedId>("explain");
  const [note, setNote] = useState("");
  const [day, setDay] = useState("");
  const [hour, setHour] = useState(16);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState<CountryId | null>(null);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<{ code: string; trial: boolean; phone: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  const choice = picked ?? fromAddress(query);
  const { country, grade, subject, units, lesson } = useMemo(() => settle(choice), [choice]);
  const current: Lesson = { country: country.id, grade: grade.slug, subject: subject.id, lesson: lesson?.id ?? "" };
  const place = places[country.id];
  const code = phoneCountry ?? country.id;
  const phase = phaseOf(hour);

  /** Changes part of the form and forgets the complaint about it. */
  function edit(field: BookingField, change: () => void) {
    change();
    setMessage("");
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
  }

  function complain(found: BookingErrors, text: string) {
    setErrors(found);
    setMessage(text);
    const first = (["day", "name", "phone", "note"] as const).find((field) => found[field]);
    const target = first && form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    if (!target) return;
    const control = target.matches("input, textarea") ? target : target.querySelector<HTMLElement>("input");
    control?.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const zone = place.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const request: BookingRequest = { ...current, need, note, day, hour, zone, name, phone, phoneCountry: code };
    const found = bookingErrors(request, Date.now());
    if (Object.keys(found).length > 0) return complain(found, "بقيت بيانات ناقصة.");
    setErrors({});
    setMessage("");
    startTransition(async () => {
      try {
        const result = await sendBooking(request);
        if (result.ok) setSent({ code: result.code, trial: result.trial, phone: fullPhone(phone, code) });
        else complain(result.errors ?? {}, result.message);
      } catch {
        setMessage("انقطع الاتصال قبل أن يصل طلبك. بياناتك ما زالت هنا، حاول مرة أخرى.");
      }
    });
  }

  function again() {
    setSent(null);
    setDay("");
    setNote("");
  }

  useEffect(() => {
    if (!sent) return;
    window.scrollTo({ top: 0 });
    done.current?.focus({ preventScroll: true });
  }, [sent]);

  const when = day ? `${dayLabel(day)}، ${hourLabel(hour)}` : hourLabel(hour);
  const gradeName = country.id === "intl" ? grade.name : `${grade.name}، ${country.label}`;

  return (
    <div className="booking lit-sky" data-phase={phase} data-sent={sent !== null}>
      <Suspense fallback={null}>
        <Address onRead={setQuery} />
      </Suspense>

      <main>
        <div aria-hidden className="booking-sky">
          <Stars />
          <Render name="cloud" sizes="420px" eager className="booking-cloud booking-cloud-1" />
          <Render name="cloud" sizes="640px" eager className="booking-cloud booking-cloud-2" />
          {sent && <Image src="/class/plane.webp" alt="" width={400} height={400} sizes="300px" loading="eager" className="plane" />}
        </div>

        <div className="shell booking-grid">
          <div className="booking-stage">
            <div className="booking-copy">
              <h1 className="font-display">احجز حصة مع معلّم</h1>
              <p>اختر الدرس والوقت الذي يناسبك، ونؤكد لك الموعد على واتساب.</p>
            </div>
            <ClassScene subject={subject.id} />
          </div>

          {sent ? (
            <section className="booking-panel booked" aria-labelledby="booked-title">
              <h2 id="booked-title" ref={done} tabIndex={-1} className="font-display">
                وصلنا طلبك
              </h2>
              <p className="booked-lead">
                نراجع الموعد ونؤكده لك على واتساب <bdi dir="ltr">{sent.phone}</bdi>
              </p>
              <dl>
                <div>
                  <dt>الحصة</dt>
                  <dd>
                    <bdi>{subject.name}</bdi>
                    {lesson && (
                      <>
                        : <bdi>{lesson.title}</bdi>
                      </>
                    )}
                  </dd>
                </div>
                <div>
                  <dt>الصف</dt>
                  <dd>{gradeName}</dd>
                </div>
                <div>
                  <dt>الموعد المطلوب</dt>
                  <dd>
                    {when} {place.clock}
                  </dd>
                </div>
                <div>
                  <dt>رقم الطلب</dt>
                  <dd>
                    <bdi dir="ltr" className="font-display">
                      {sent.code}
                    </bdi>
                  </dd>
                </div>
              </dl>
              {sent.trial && <p className="booked-trial">وضع التجربة: حُفظ الطلب في ملف على هذا الجهاز، ولم يصل إلى فريق نفهم.</p>}
              <div className="booked-actions">
                <Link href={subjectPath(country.id, grade.slug, subject.id) + (lesson ? `/${lesson.id}` : "")} className="button button-blue">
                  {lesson ? "افتح صفحة الدرس" : "شاهد دروس المادة"}
                </Link>
                <button type="button" className="text-link" onClick={again}>
                  احجز حصة أخرى
                </button>
              </div>
            </section>
          ) : (
            <form ref={form} className="booking-panel" noValidate onSubmit={submit}>
              <section aria-labelledby="part-lesson">
                <h2 id="part-lesson" className="font-display">
                  ماذا تريد أن تفهم؟
                </h2>
                <div className="field-row">
                  <label className="field">
                    <span>الدولة</span>
                    <select value={country.id} onChange={(e) => setPicked({ ...current, country: e.target.value as CountryId, lesson: "" })}>
                      {countries.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.id === "intl" ? "منهج دولي" : item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>{country.id === "intl" ? "الشهادة" : "الصف"}</span>
                    <select value={grade.slug} onChange={(e) => setPicked({ ...current, grade: e.target.value, lesson: "" })}>
                      {stagesOf(country.grades).map((stage) =>
                        stage.label ? (
                          <optgroup key={stage.label} label={stage.label}>
                            {stage.grades.map((item) => (
                              <option key={item.slug} value={item.slug}>
                                {item.name}
                              </option>
                            ))}
                          </optgroup>
                        ) : (
                          stage.grades.map((item) => (
                            <option key={item.slug} value={item.slug}>
                              {item.name}
                            </option>
                          ))
                        ),
                      )}
                    </select>
                  </label>
                </div>

                <div role="radiogroup" aria-label="المادة" className="book-subjects">
                  {grade.subjects.map((item) => (
                    <label key={item.id}>
                      <input type="radio" name="subject" className="sr-only" checked={item.id === subject.id} onChange={() => setPicked({ ...current, subject: item.id, lesson: "" })} />
                      <Render name={item.id} sizes="64px" />
                      <bdi>{item.name}</bdi>
                    </label>
                  ))}
                </div>

                <label className="field">
                  <span>الدرس</span>
                  <select value={current.lesson} onChange={(e) => setPicked({ ...current, lesson: e.target.value })}>
                    <option value="">لم أحدّد درسًا بعينه</option>
                    {units.map((unit) => (
                      <optgroup key={unit.title} label={unit.title}>
                        {unit.lessons.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.title}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </label>

                <div role="radiogroup" aria-label="ما الذي تحتاج إليه؟" className="needs">
                  {needs.map((item) => (
                    <label key={item.id}>
                      <input type="radio" name="need" className="sr-only" checked={item.id === need} onChange={() => setNeed(item.id)} />
                      {item.label}
                    </label>
                  ))}
                </div>

                <label className="field">
                  <span>
                    ما الذي لم تفهمه؟ <small>اختياري</small>
                  </span>
                  <textarea
                    rows={3}
                    maxLength={NOTE_LIMIT}
                    value={note}
                    data-field="note"
                    aria-invalid={Boolean(errors.note)}
                    aria-describedby={errors.note ? "error-note" : undefined}
                    onChange={(e) => edit("note", () => setNote(e.target.value))}
                  />
                </label>
                <FieldError field="note" errors={errors} />
              </section>

              <section aria-labelledby="part-time">
                <h2 id="part-time" className="font-display">
                  متى تناسبك الحصة؟
                </h2>
                <DayPicker day={day} error={errors.day} onChange={(value) => edit("day", () => setDay(value))} />
                <FieldError field="day" errors={errors} />
                <SkyDial hour={hour} clock={place.clock} onChange={setHour} />
              </section>

              <section aria-labelledby="part-contact">
                <h2 id="part-contact" className="font-display">
                  على أي رقم نؤكد الموعد؟
                </h2>
                <label className="field">
                  <span>اسم الطالب</span>
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    value={name}
                    data-field="name"
                    aria-required="true"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "error-name" : undefined}
                    onChange={(e) => edit("name", () => setName(e.target.value))}
                  />
                </label>
                <FieldError field="name" errors={errors} />

                <div className="field">
                  <label htmlFor="booking-phone">رقم واتساب ولي الأمر</label>
                  <div className="phone">
                    <select
                      aria-label="رمز الدولة"
                      value={code}
                      onChange={(e) => {
                        const next = e.target.value as CountryId;
                        edit("phone", () => setPhoneCountry(next));
                      }}
                    >
                      {countries.map((item) => (
                        <option key={item.id} value={item.id}>
                          {/* The mark keeps the plus sign on the left of the number. */}
                          {item.id === "intl" ? "رقم دولي آخر" : `${item.label} \u200e${places[item.id].code}`}
                        </option>
                      ))}
                    </select>
                    <input
                      id="booking-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete={code === "intl" ? "tel" : "tel-national"}
                      maxLength={30}
                      value={phone}
                      data-field="phone"
                      aria-required="true"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "error-phone" : "hint-phone"}
                      onChange={(e) => edit("phone", () => setPhone(e.target.value))}
                    />
                  </div>
                </div>
                {errors.phone ? (
                  <FieldError field="phone" errors={errors} />
                ) : (
                  <p id="hint-phone" className="field-hint">
                    اكتب رقمك أنت إن كان عمرك 18 عامًا أو أكثر.
                  </p>
                )}
              </section>

              <div className="booking-send">
                <div>
                  <h3 className="font-display">
                    <bdi>{lesson ? lesson.title : subject.name}</bdi>
                  </h3>
                  <p>
                    {lesson && (
                      <>
                        <bdi>{subject.name}</bdi>،{" "}
                      </>
                    )}
                    {gradeName}
                  </p>
                  <p>{day ? `${when} ${place.clock}` : `${when}، ولم تختر اليوم بعد`}</p>
                </div>
                <button type="submit" className="button button-sun" aria-disabled={pending}>
                  {pending ? "نرسل طلبك…" : "أرسل الطلب"}
                </button>
                <p role="alert" className="booking-message">
                  {message}
                </p>
              </div>
            </form>
          )}
        </div>
      </main>
      {footer}
    </div>
  );
}
