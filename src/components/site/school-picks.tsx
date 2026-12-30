"use client";

import Image from "next/image";
import { countries, type Country, type CountryId } from "@/data/curriculum";
import { places } from "@/lib/booking";
import { Picklist, type PickGroup } from "./picklist";

type Tone = { tone?: "glass" | "paper"; quiet?: boolean };
const nameOf = (country: Country) => (country.id === "intl" ? "منهج دولي" : country.label);

/** Each country by something its students know: the pyramids, Kingdom Tower, Burj Khalifa, the pearl, Kuwait Towers. */
export function Landmark({ country, sizes }: { country: CountryId; sizes: string }) {
  return <Image src={`/places/${country}.webp`} alt="" width={360} height={360} sizes={sizes} loading="eager" draggable={false} />;
}

export function CountryPick({ value, onChange, ...tone }: { value: CountryId; onChange: (id: CountryId) => void } & Tone) {
  return (
    <Picklist
      {...tone}
      label="الدولة"
      look="places"
      value={value}
      art={<Landmark country={value} sizes="48px" />}
      groups={[{ id: "all", options: countries.map((item) => ({ value: item.id, label: nameOf(item), art: <Landmark country={item.id} sizes="112px" /> })) }]}
      onChange={onChange}
    />
  );
}

/** Grades as the numbered tiles of the home page, a row for each stage of school. */
export function GradePick({ country, value, onChange, ...tone }: { country: Country; value: string; onChange: (slug: string) => void } & Tone) {
  const groups: PickGroup<string>[] = [];
  for (const grade of country.grades) {
    if (grade.stage || groups.length === 0) groups.push({ id: grade.slug, title: grade.stage, options: [] });
    groups[groups.length - 1].options.push({ value: grade.slug, label: grade.name, face: grade.mark });
  }
  const mark = country.grades.find((grade) => grade.slug === value)?.mark;
  return (
    <Picklist
      {...tone}
      label={country.id === "intl" ? "الشهادة" : "الصف"}
      look="tiles"
      value={value}
      art={country.id === "intl" ? undefined : <span className="pick-mark font-display">{mark}</span>}
      groups={groups}
      onChange={onChange}
    />
  );
}

export function LessonPick({ units, value, onChange }: { units: { title: string; lessons: { id: string; title: string }[] }[]; value: string; onChange: (id: string) => void }) {
  const numeral = (unit: number, sizes: string) => <Image src={`/numerals/${unit}.webp`} alt="" width={320} height={320} sizes={sizes} draggable={false} />;
  return (
    <Picklist
      label="الدرس"
      look="rows"
      value={value}
      art={value ? numeral(Number(value.split("-")[0]), "48px") : undefined}
      groups={[
        { id: "none", options: [{ value: "", label: "لم أحدّد درسًا بعينه" }] },
        ...units.map((unit, i) => ({ id: `unit-${i + 1}`, title: unit.title, art: numeral(i + 1, "56px"), options: unit.lessons.map((lesson) => ({ value: lesson.id, label: lesson.title })) })),
      ]}
      onChange={onChange}
    />
  );
}

export function CodePick({ value, onChange }: { value: CountryId; onChange: (id: CountryId) => void }) {
  // The mark keeps the plus sign on the left of the number.
  const code = (id: CountryId) => (id === "intl" ? "" : `\u200e${places[id].code}`);
  return (
    <Picklist
      quiet
      label="رمز الدولة"
      look="rows"
      value={value}
      art={<Landmark country={value} sizes="48px" />}
      groups={[
        {
          id: "all",
          options: countries.map((item) => ({
            value: item.id,
            label: item.id === "intl" ? "رقم دولي آخر" : `${item.label} ${code(item.id)}`,
            face: item.id === "intl" ? undefined : (
              <>
                {item.label} <b className="pick-code">{code(item.id)}</b>
              </>
            ),
            art: <Landmark country={item.id} sizes="56px" />,
          })),
        },
      ]}
      onChange={onChange}
    />
  );
}
