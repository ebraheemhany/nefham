import { useT } from "@/i18n/client";
import { Fraction } from "@/components/home/fraction";
import type { FractionValue } from "@/data/lesson-content";
import type { Line } from "@/data/questions";
import { written } from "@/data/questions/types";
import { dirOf, type Lang } from "@/i18n/config";

/** German schools write a dot for times and a colon for divided by. */
const germanSigns: Record<string, string> = { "×": "·", "÷": ":" };
const spokenSigns: Record<string, string> = { "+": "زائد", "−": "ناقص", "×": "في", "÷": "على", "=": "يساوي", "؟": "كم" };

function Part({ value }: { value: FractionValue }) {
  const t = useT();
  return (
    <>
      <span className="sr-only">{t("{value} على {value2}", { value: value[0], value2: value[1] })}</span>
      <span aria-hidden>
        <Fraction top={value[0]} bottom={value[1]} />
      </span>
    </>
  );
}

/** The language and direction of a question, which may not be those of the page. */
export function tongueOf({ lang, ltr }: { lang?: Lang; ltr?: boolean }) {
  const own = ltr ? "en" : (lang ?? "ar");
  return { lang: own, dir: dirOf(own) };
}

/** Draws text that may hold fractions and sums, and reads them out properly. */
export function QuizLine({ line }: { line: Line }) {
  const t = useT();
  if (typeof line === "string") return <bdi>{line}</bdi>;
  return (
    <>
      {line.map((bit, i) => {
        if (typeof bit === "string") return <span key={i}>{i ? ` ${bit} ` : `${bit} `}</span>;
        if (Array.isArray(bit)) return <Part key={i} value={bit} />;
        return (
          <span key={i} className="sum">
            {bit.sum.map((term, k) =>
              Array.isArray(term) ? (
                <Part key={k} value={term} />
              ) : typeof term === "string" && spokenSigns[term] ? (
                <span key={k}>
                  <span className="sr-only">{t(spokenSigns[term])}</span>
                  <span aria-hidden>{t.lang !== "ar" && term === "؟" ? "?" : t.lang === "de" ? (germanSigns[term] ?? term) : term}</span>
                </span>
              ) : (
                <bdi key={k}>{typeof term === "number" ? written(term, t.lang) : term}</bdi>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}
