import { Fraction } from "@/components/home/fraction";
import type { FractionValue } from "@/data/lesson-content";
import type { Line } from "@/data/questions";

const spokenSigns: Record<string, string> = { "+": "زائد", "−": "ناقص", "×": "في", "÷": "على", "=": "يساوي", "؟": "كم" };

function Part({ value }: { value: FractionValue }) {
  return (
    <>
      <span className="sr-only">
        {value[0]} على {value[1]}
      </span>
      <span aria-hidden>
        <Fraction top={value[0]} bottom={value[1]} />
      </span>
    </>
  );
}

/** Draws text that may hold fractions and sums, and reads them out properly. */
export function QuizLine({ line }: { line: Line }) {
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
                  <span className="sr-only">{spokenSigns[term]}</span>
                  <span aria-hidden>{term}</span>
                </span>
              ) : (
                <bdi key={k}>{typeof term === "number" ? term.toLocaleString("en-US") : term}</bdi>
              ),
            )}
          </span>
        );
      })}
    </>
  );
}
