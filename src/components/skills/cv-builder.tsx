"use client";

import { useT } from "@/i18n/client";
import { dirOf, langNames, langs, type Lang } from "@/i18n/config";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useConfirm } from "@/components/site/confirm";
import { accents, advice, cvStore, EMPTY_CV, EXAMPLE, filled, listOf, newEntry, type Cv, type Entry } from "@/lib/skills/cv";
import { useInBrowser } from "@/lib/store";

const accentNames: Record<string, string> = { "#0b63c4": "أزرق", "#0f7f56": "أخضر", "#b3261e": "أحمر", "#33405a": "رمادي داكن" };

export function CvBuilder() {
  const t = useT();
  const cv = cvStore.useValue();
  const ready = useInBrowser();
  const page = useRef<HTMLDivElement>(null);
  const [tooLong, setTooLong] = useState(false);
  const { ask, confirm } = useConfirm();
  const set = (part: Partial<Cv>) => cvStore.write((now) => ({ ...now, ...part }));
  const lang = cv.lang || t.lang;
  const blank = JSON.stringify({ ...cv, lang: "", accent: accents[0] }) === JSON.stringify(EMPTY_CV);
  const tips = ready ? advice(cv, tooLong) : [];

  // The page has a fixed height, so what does not fit can be measured.
  useEffect(() => {
    const sheet = page.current;
    if (!sheet) return;
    const measure = () => {
      const last = [...sheet.querySelectorAll(":scope > div > :not([data-ghost])")].at(-1);
      if (last) setTooLong(last.getBoundingClientRect().bottom > sheet.getBoundingClientRect().bottom - parseFloat(getComputedStyle(sheet).paddingBottom) + 2);
    };
    const watch = new ResizeObserver(measure);
    watch.observe(sheet);
    for (const child of sheet.children) watch.observe(child);
    measure();
    return () => watch.disconnect();
  }, [cv]);

  function print() {
    // Browsers suggest the page's title as the file's name.
    const title = document.title;
    document.title = `${cv.name.trim() || "CV"} - CV`;
    window.print();
    document.title = title;
  }

  return (
    <div className="cv">
      {confirm}
      <form className="cv-form" onSubmit={(event) => event.preventDefault()}>
        <div className="cv-card cv-start">
          <div role="radiogroup" aria-label={t("لغة السيرة")} className="segmented cv-langs">
            {langs.map((item) => (
              <label key={item} lang={item}>
                <input type="radio" name="cv-lang" className="sr-only" checked={lang === item} onChange={() => set({ lang: item })} />
                {langNames[item]}
              </label>
            ))}
          </div>
          <div role="radiogroup" aria-label={t("لون السيرة")} className="cv-accents">
            {accents.map((accent) => (
              <label key={accent} style={{ "--accent": accent } as CSSProperties}>
                <input
                  type="radio"
                  name="cv-accent"
                  className="sr-only"
                  aria-label={t(accentNames[accent])}
                  checked={cv.accent === accent}
                  onChange={() => set({ accent })}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            className="text-link"
            onClick={async () => {
              if (blank) cvStore.write(() => ({ ...EXAMPLE[lang], accent: cv.accent }));
              else if (await ask(t("يُمسح ما كتبته في السيرة. هل تمسحه؟"), t("امسحه"))) cvStore.write(() => ({ ...EMPTY_CV, lang: cv.lang, accent: cv.accent }));
            }}
          >
            {blank ? t("أرني مثالًا") : t("امسح وابدأ من جديد")}
          </button>
        </div>
        <Part title={t("من أنت؟")}>
          <Text label={t("الاسم")} value={cv.name} max={80} autoComplete="name" onChange={(name) => set({ name })} />
          <Text label={t("سطر يعرّف بك")} hint={t("مثل: طالب هندسة يبحث عن تدريب صيفي")} value={cv.title} max={120} onChange={(title) => set({ title })} />
          <div className="cv-pair">
            <Text label={t("البريد الإلكتروني")} type="email" ltr value={cv.email} max={120} autoComplete="email" onChange={(email) => set({ email })} />
            <Text label={t("رقم الهاتف")} type="tel" ltr value={cv.phone} max={40} autoComplete="tel" onChange={(phone) => set({ phone })} />
          </div>
          <div className="cv-pair">
            <Text label={t("المدينة والبلد")} value={cv.city} max={80} onChange={(city) => set({ city })} />
            <Text label={t("رابط أعمالك أو حسابك المهني")} ltr value={cv.link} max={160} onChange={(link) => set({ link })} />
          </div>
          <Text
            label={t("نبذة عنك")}
            hint={t("ثلاثة أسطر: ماذا تجيد، وماذا فعلت، وماذا تريد")}
            rows={4}
            value={cv.about}
            max={900}
            onChange={(about) => set({ about })}
          />
        </Part>
        <Entries
          title={t("التعليم")}
          add={t("أضف مرحلة دراسية")}
          labels={[t("الشهادة أو المرحلة"), t("المدرسة أو الجامعة")]}
          list={cv.education}
          onChange={(education) => set({ education })}
        />
        <Entries
          title={t("الخبرات والأنشطة")}
          note={t("العمل التطوعي ونشاط المدرسة ومشروعك الخاص كلها خبرة.")}
          add={t("أضف خبرة")}
          labels={[t("ماذا كان دورك؟"), t("أين؟")]}
          points
          list={cv.experience}
          onChange={(experience) => set({ experience })}
        />
        <Part title={t("المهارات واللغات")}>
          <Text label={t("المهارات")} hint={t("افصل بينها بفاصلة")} rows={2} value={cv.skills} max={600} onChange={(skills) => set({ skills })} />
          <Text label={t("اللغات")} hint={t("مثل: العربية: اللغة الأم، الإنجليزية: جيد")} value={cv.languages} max={300} onChange={(languages) => set({ languages })} />
        </Part>
        <a href="#cv-page" className="button button-small button-navy cv-peek">
          {t("شاهد سيرتك")}
        </a>
      </form>
      <div id="cv-page" className="cv-side">
        <div className="cv-print">
          <button type="button" className="button button-sun" disabled={!cv.name.trim()} onClick={print}>
            {t("حمّلها PDF")}
          </button>
          <p>{cv.name.trim() ? t("تفتح نافذة الطباعة. اختر منها «حفظ كملف PDF».") : t("اكتب اسمك أولًا.")}</p>
        </div>
        <Sheet cv={cv} lang={lang} page={page} />
        <section className="cv-card cv-tips" aria-labelledby="tips-title">
          <h2 id="tips-title" className="font-display">
            {!ready || tips.length > 0 ? t("ما الذي يجعلها أقوى؟") : t("سيرتك جاهزة")}
          </h2>
          {tips.length > 0 ? (
            <ul aria-live="polite">
              {tips.slice(0, 3).map((tip) => (
                <li key={tip}>{t(tip)}</li>
              ))}
            </ul>
          ) : (
            <p>{ready && t("اطلب من شخص آخر أن يقرأها قبل أن ترسلها. عين جديدة تلتقط ما فاتك.")}</p>
          )}
          <p className="account-hint">{t("سيرتك محفوظة على هذا الجهاز وحده، ولا تصل إلينا.")}</p>
        </section>
      </div>
    </div>
  );
}

function Part({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <fieldset className="cv-card">
      <legend className="font-display">{title}</legend>
      {note && <p className="account-hint">{note}</p>}
      {children}
    </fieldset>
  );
}

type TextProps = {
  label: string;
  hint?: string;
  value: string;
  max: number;
  rows?: number;
  type?: string;
  ltr?: boolean;
  autoComplete?: string;
  onChange: (value: string) => void;
};
function Text({ label, hint, value, max, rows, type = "text", ltr, autoComplete, onChange }: TextProps) {
  const shared = { value, maxLength: max, dir: ltr ? "ltr" : "auto", onChange: (event: { target: { value: string } }) => onChange(event.target.value) } as const;
  return (
    <label className="cv-field">
      <span>
        {label} {hint && <small>{hint}</small>}
      </span>
      {rows ? <textarea rows={rows} {...shared} /> : <input type={type} autoComplete={autoComplete ?? "off"} {...shared} />}
    </label>
  );
}

function Entries({
  title,
  note,
  add,
  labels,
  points,
  list,
  onChange,
}: {
  title: string;
  note?: string;
  add: string;
  labels: [string, string];
  points?: boolean;
  list: Entry[];
  onChange: (list: Entry[]) => void;
}) {
  const t = useT();
  const edit = (at: number, part: Partial<Entry>) => onChange(list.map((entry, i) => (i === at ? { ...entry, ...part } : entry)));
  return (
    <Part title={title} note={note}>
      {list.map((entry, i) => (
        <div key={i} role="group" aria-label={`${title} ${i + 1}`} className="cv-entry">
          <div className="cv-pair">
            <Text label={labels[0]} value={entry.what} max={120} onChange={(what) => edit(i, { what })} />
            <Text label={labels[1]} value={entry.where} max={120} onChange={(where) => edit(i, { where })} />
          </div>
          <Text label={t("متى؟")} hint={t("مثل: 2024 إلى الآن")} value={entry.when} max={60} onChange={(when) => edit(i, { when })} />
          {points && (
            <Text label={t("ماذا أنجزت؟")} hint={t("نقطة في كل سطر، تبدأ بفعل")} rows={3} value={entry.points} max={800} onChange={(text) => edit(i, { points: text })} />
          )}
          {list.length > 1 && (
            <button type="button" className="text-link" onClick={() => onChange(list.filter((_, k) => k !== i))}>
              {t("احذف")}
              <span className="sr-only">
                {" "}
                {title} {i + 1}
              </span>
            </button>
          )}
        </div>
      ))}
      <button type="button" className="button button-small button-quiet" disabled={list.length >= 8} onClick={() => onChange([...list, newEntry()])}>
        {add}
      </button>
    </Part>
  );
}

/** In the language of the CV, which may not be that of the page. */
const headings: Record<Lang, Record<"about" | "education" | "experience" | "skills" | "languages" | "name" | "title", string>> = {
  ar: { about: "نبذة", education: "التعليم", experience: "الخبرات والأنشطة", skills: "المهارات", languages: "اللغات", name: "اسمك هنا", title: "سطر يعرّف بك" },
  en: { about: "Profile", education: "Education", experience: "Experience", skills: "Skills", languages: "Languages", name: "Your name", title: "One line about you" },
  fr: { about: "Profil", education: "Formation", experience: "Expériences", skills: "Compétences", languages: "Langues", name: "Ton nom", title: "Une ligne sur toi" },
  de: { about: "Profil", education: "Ausbildung", experience: "Erfahrung", skills: "Kenntnisse", languages: "Sprachen", name: "Dein Name", title: "Eine Zeile über dich" },
};

/** The page as it prints: every size in it follows its own width, so the screen and the paper match. */
function Sheet({ cv, lang, page }: { cv: Cv; lang: Lang; page: React.RefObject<HTMLDivElement | null> }) {
  const t = useT();
  const own = headings[lang];
  const block = (title: string, list: Entry[]) =>
    list.some(filled) && (
      <section>
        <h3>{title}</h3>
        {list.filter(filled).map((entry, i) => (
          <div key={i} className="sheet-entry">
            {(entry.what || entry.where || entry.when) && (
              <p>
                <strong>{entry.what || entry.where}</strong>
                {entry.when && <span>{entry.when}</span>}
              </p>
            )}
            {entry.what && entry.where && <p className="sheet-where">{entry.where}</p>}
            {entry.points.trim() && (
              <ul>
                {entry.points
                  .split("\n")
                  .map((line) => line.replace(/^[-•*]\s*/, "").trim())
                  .filter(Boolean)
                  .map((line, k) => (
                    <li key={k}>{line}</li>
                  ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    );
  const contact = [cv.email, cv.phone, cv.city, cv.link].map((item) => item.trim()).filter(Boolean);
  const skills = listOf(cv.skills);
  const languages = listOf(cv.languages);
  // What is still missing shows as a pale outline, and never reaches the paper.
  const missing = [
    !cv.about.trim() && own.about,
    !cv.experience.some(filled) && own.experience,
    !cv.education.some(filled) && own.education,
    skills.length === 0 && own.skills,
    languages.length === 0 && own.languages,
  ].filter((title) => title !== false);

  return (
    <div className="sheet-frame">
      <div ref={page} className="sheet" role="img" aria-label={t("معاينة السيرة")} lang={lang} dir={dirOf(lang)} style={{ "--accent": cv.accent } as CSSProperties}>
        <div>
          <header>
            <h2 data-empty={!cv.name.trim()}>{cv.name.trim() || own.name}</h2>
            <p data-empty={!cv.title.trim()}>{cv.title.trim() || own.title}</p>
            {contact.length > 0 && (
              <ul>
                {contact.map((item) => (
                  <li key={item}>
                    <bdi>{item}</bdi>
                  </li>
                ))}
              </ul>
            )}
          </header>
          {cv.about.trim() && (
            <section>
              <h3>{own.about}</h3>
              <p>{cv.about.trim()}</p>
            </section>
          )}
          {block(own.experience, cv.experience)}
          {block(own.education, cv.education)}
          {(skills.length > 0 || languages.length > 0) && (
            <div className="sheet-pair">
              {skills.length > 0 && (
                <section>
                  <h3>{own.skills}</h3>
                  <ul className="sheet-skills">
                    {skills.map((skill, i) => (
                      <li key={i}>{skill}</li>
                    ))}
                  </ul>
                </section>
              )}
              {languages.length > 0 && (
                <section>
                  <h3>{own.languages}</h3>
                  <ul className="sheet-languages">
                    {languages.map((language, i) => (
                      <li key={i}>{language}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
          {missing.map((title) => (
            <section key={title} data-ghost aria-hidden>
              <h3>{title}</h3>
              <i />
              <i />
              <i />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
