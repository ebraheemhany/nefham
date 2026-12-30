"use client";

import Image from "next/image";
import { Link, useT } from "@/i18n/client";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { applyToTeach } from "@/app/[lang]/teach/actions";
import { ClassScene } from "@/components/book/class-scene";
import { Render } from "@/components/home/render";
import { CodePick } from "@/components/site/school-picks";
import { Stars } from "@/components/site/stars";
import { countries, type CountryId, type SubjectArt } from "@/data/curriculum";
import { fullPhone } from "@/lib/booking";
import {
  ABOUT_LIMIT,
  applicationErrors,
  experiences,
  levelsTaught,
  teachable,
  times,
  type Application,
  type ApplicationErrors,
  type ApplicationField,
} from "@/lib/teaching";

const EMPTY: Application = { name: "", phoneCountry: "eg", phone: "", countries: [], subjects: [], levels: [], experience: "some", times: [], link: "", about: "" };
const order: ApplicationField[] = ["subjects", "countries", "levels", "times", "link", "about", "name", "phone"];
const toggled = <T,>(list: T[], item: T) => (list.includes(item) ? list.filter((other) => other !== item) : [...list, item]);

/** The island becomes the teacher's own class: their subject stands on it, in the light of the hours they pick. */
export function Teach({ footer }: { footer: ReactNode }) {
  const t = useT();
  const subjects = t.all(teachable);
  const [form, setForm] = useState(EMPTY);
  const [subject, setSubject] = useState<SubjectArt>("arabic");
  const [phase, setPhase] = useState<string>("day");
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<{ code: string; phone: string } | null>(null);
  const [pending, start] = useTransition();
  const box = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  function edit(field: ApplicationField | null, part: Partial<Application>) {
    setForm({ ...form, ...part });
    setMessage("");
    if (field && errors[field]) setErrors({ ...errors, [field]: undefined });
  }
  function complain(found: ApplicationErrors, text: string) {
    setErrors(found);
    setMessage(text);
    const first = order.find((field) => found[field]);
    const target = first && box.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    if (!target) return;
    (target.matches("input, textarea") ? target : target.querySelector<HTMLElement>("input"))?.focus({ preventScroll: true });
    target.scrollIntoView({ block: "center" });
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    const found = applicationErrors(form);
    if (Object.keys(found).length > 0) return complain(found, t("بقيت بيانات ناقصة."));
    start(async () => {
      try {
        const result = await applyToTeach(form, t.lang);
        if (result.ok) setSent({ code: result.code, phone: fullPhone(form.phone, form.phoneCountry) });
        else complain(result.errors ?? {}, t(result.message));
      } catch {
        setMessage(t("انقطع الاتصال قبل أن يصل طلبك. بياناتك ما زالت هنا، حاول مرة أخرى."));
      }
    });
  }
  useEffect(() => {
    if (!sent) return;
    window.scrollTo({ top: 0 });
    done.current?.focus({ preventScroll: true });
  }, [sent]);

  const problem = (field: ApplicationField) => {
    const text = errors[field];
    return text ? (
      <p id={`teach-${field}`} className="field-error">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 7v6M12 16.6v.1" />
        </svg>
        {t(text)}
      </p>
    ) : null;
  };
  const told = (field: ApplicationField) => ({
    "data-field": field,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `teach-${field}` : undefined,
  });

  return (
    <div className="booking lit-sky" data-phase={phase} data-sent={sent !== null}>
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
              <h1 className="font-display">{t("اشرح لمن ينتظر شرحك")}</h1>
              <p>{t("أخبرنا ماذا تدرّس ومتى، وسنتواصل معك على واتساب.")}</p>
            </div>
            <ClassScene subject={subject} />
          </div>
          {sent ? (
            <section className="booking-panel booked" aria-labelledby="teach-done">
              <h2 id="teach-done" ref={done} tabIndex={-1} className="font-display">
                {t("وصلنا طلبك")}
              </h2>
              <p className="booked-lead">{t.rich("يقرؤه فريق نفهم، ويتواصل معك على واتساب {phone}", { phone: <bdi dir="ltr">{sent.phone}</bdi> })}</p>
              <dl>
                <div>
                  <dt>{t("تدرّس")}</dt>
                  <dd>
                    {subjects
                      .filter((item) => form.subjects.includes(item.id))
                      .map((item) => item.name)
                      .join(t("، "))}
                  </dd>
                </div>
                <div>
                  <dt>{t("رقم الطلب")}</dt>
                  <dd>
                    <bdi dir="ltr" className="font-display">
                      {sent.code}
                    </bdi>
                  </dd>
                </div>
              </dl>
              <div className="booked-actions">
                <Link href="/" className="button button-blue">
                  {t("ارجع إلى الرئيسية")}
                </Link>
              </div>
            </section>
          ) : (
            <form ref={box} className="booking-panel" noValidate onSubmit={submit}>
              <section aria-labelledby="teach-what">
                <h2 id="teach-what" className="font-display">
                  {t("ماذا تدرّس؟")}
                </h2>
                <div role="group" aria-label={t("المواد")} className="book-subjects teach-subjects" {...told("subjects")}>
                  {subjects.map((item) => (
                    <label key={item.id}>
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={form.subjects.includes(item.id)}
                        onChange={(event) => {
                          edit("subjects", { subjects: toggled(form.subjects, item.id) });
                          if (event.target.checked) setSubject(item.id);
                        }}
                      />
                      <Render name={item.id} sizes="64px" />
                      {item.name}
                    </label>
                  ))}
                </div>
                {problem("subjects")}
                <h3 className="teach-ask">{t("أي مناهج؟")}</h3>
                <div role="group" aria-label={t("المناهج")} className="needs" {...told("countries")}>
                  {t.all(countries).map((item) => (
                    <label key={item.id}>
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={form.countries.includes(item.id)}
                        onChange={() => edit("countries", { countries: toggled<CountryId>(form.countries, item.id) })}
                      />
                      {item.label}
                    </label>
                  ))}
                </div>
                {problem("countries")}
                <h3 className="teach-ask">{t("أي مراحل؟")}</h3>
                <div role="group" aria-label={t("المراحل")} className="needs" {...told("levels")}>
                  {t.all(levelsTaught).map((item) => (
                    <label key={item.id}>
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={form.levels.includes(item.id)}
                        onChange={() => edit("levels", { levels: toggled<string>(form.levels, item.id) })}
                      />
                      {item.name}
                    </label>
                  ))}
                </div>
                {problem("levels")}
              </section>
              <section aria-labelledby="teach-when">
                <h2 id="teach-when" className="font-display">
                  {t("متى تحب أن تشرح؟")}
                </h2>
                <div role="group" aria-label={t("الأوقات")} className="teach-times" {...told("times")}>
                  {t.all(times).map((item) => (
                    <label key={item.id} data-time={item.phase}>
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={form.times.includes(item.id)}
                        onChange={(event) => {
                          edit("times", { times: toggled<string>(form.times, item.id) });
                          if (event.target.checked) setPhase(item.phase);
                        }}
                      />
                      <Image
                        src={item.phase === "night" ? "/night/moon.webp" : "/class/sun.webp"}
                        alt=""
                        width={400}
                        height={400}
                        sizes="72px"
                        loading="eager"
                        draggable={false}
                      />
                      <strong className="font-display">{item.name}</strong>
                      <span>{item.hours}</span>
                    </label>
                  ))}
                </div>
                {problem("times")}
              </section>
              <section aria-labelledby="teach-how">
                <h2 id="teach-how" className="font-display">
                  {t("عرّفنا بشرحك")}
                </h2>
                <div role="radiogroup" aria-label={t("خبرتك في التدريس")} className="needs teach-first">
                  {t.all(experiences).map((item) => (
                    <label key={item.id}>
                      <input
                        type="radio"
                        name="experience"
                        className="sr-only"
                        checked={form.experience === item.id}
                        onChange={() => edit(null, { experience: item.id })}
                      />
                      {item.name}
                    </label>
                  ))}
                </div>
                <label className="field">
                  <span>
                    {t("رابط درس شرحته")} <small>{t("اختياري، على يوتيوب أو غيره")}</small>
                  </span>
                  <input
                    type="text"
                    inputMode="url"
                    dir="ltr"
                    maxLength={300}
                    value={form.link}
                    {...told("link")}
                    onChange={(event) => edit("link", { link: event.target.value })}
                  />
                </label>
                {problem("link")}
                <label className="field">
                  <span>
                    {t("كيف تشرح درسًا صعبًا؟")} <small>{t("اختياري")}</small>
                  </span>
                  <textarea rows={3} maxLength={ABOUT_LIMIT} value={form.about} {...told("about")} onChange={(event) => edit("about", { about: event.target.value })} />
                </label>
                {problem("about")}
              </section>
              <section aria-labelledby="teach-who">
                <h2 id="teach-who" className="font-display">
                  {t("كيف نصل إليك؟")}
                </h2>
                <label className="field">
                  <span>{t("اسمك")}</span>
                  <input
                    type="text"
                    autoComplete="name"
                    maxLength={60}
                    aria-required="true"
                    value={form.name}
                    {...told("name")}
                    onChange={(event) => edit("name", { name: event.target.value })}
                  />
                </label>
                {problem("name")}
                <div className="field">
                  <label htmlFor="teach-phone">{t("رقم واتساب")}</label>
                  <div className="phone">
                    <CodePick value={form.phoneCountry} onChange={(id) => edit("phone", { phoneCountry: id })} />
                    <input
                      id="teach-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      maxLength={30}
                      aria-required="true"
                      value={form.phone}
                      {...told("phone")}
                      onChange={(event) => edit("phone", { phone: event.target.value })}
                    />
                  </div>
                </div>
                {problem("phone")}
              </section>
              <div className="booking-send">
                <div>
                  <h3 className="font-display">{form.name.trim() || t("معلّم في نفهم")}</h3>
                  <p>
                    {form.subjects.length > 0
                      ? subjects
                          .filter((item) => form.subjects.includes(item.id))
                          .map((item) => item.name)
                          .join(t("، "))
                      : t("لم تختر مادة بعد")}
                  </p>
                </div>
                <button type="submit" className="button button-sun" aria-disabled={pending}>
                  {pending ? t("نرسل طلبك…") : t("أرسل الطلب")}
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
