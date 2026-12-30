import { getT } from "@/i18n/server";
import { Fraction } from "@/components/home/fraction";
import { Render } from "@/components/home/render";
import type { LessonContent } from "@/data/lesson-content";

/** The page a student would copy into their notebook. */
export async function LessonNotes({ notes }: { notes: LessonContent["notes"] }) {
  const t = await getT();
  return (
    <section className="notebook" aria-labelledby="notes-title">
      <Render name="pencil" sizes="200px" className="notebook-pencil drift" />
      <h2 id="notes-title" className="font-display">
        {t("اكتبها في كرّاستك")}
      </h2>
      <ol>
        {notes.steps.map((step) => (
          <li key={step.text}>
            <p>{step.text}</p>
            <p className="notebook-equation font-display">
              <span className="sr-only">{step.spoken}</span>
              <span aria-hidden>
                {step.equation.map((part, i) => (typeof part === "string" ? <b key={i}>{part}</b> : <Fraction key={i} top={part[0]} bottom={part[1]} />))}
              </span>
            </p>
          </li>
        ))}
      </ol>
      <p className="notebook-rule">{notes.rule}</p>
    </section>
  );
}
