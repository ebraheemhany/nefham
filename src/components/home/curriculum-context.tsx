"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { countries, type Country, type CountryId, type Grade, type Subject, type SubjectArt } from "@/data/curriculum";
import { useT } from "@/i18n/client";

type CurriculumState = {
  country: Country;
  grade: Grade;
  gradeIndex: number;
  subject: Subject;
  chooseCountry: (id: CountryId) => void;
  chooseGrade: (index: number) => void;
  chooseSubject: (id: SubjectArt) => void;
};

const CurriculumContext = createContext<CurriculumState | null>(null);

/** Opens on Egypt, sixth primary: the grade the sample lesson below belongs to. */
const START = { country: "eg" as CountryId, grade: 5, subject: "math" as SubjectArt };

export function CurriculumProvider({ children }: { children: ReactNode }) {
  const [countryId, setCountryId] = useState(START.country);
  const [index, setIndex] = useState(START.grade);
  const [subjectId, setSubjectId] = useState(START.subject);

  // Links such as /#curriculum-sa open the picker on that country.
  useEffect(() => {
    const open = () => {
      const id = window.location.hash.match(/^#curriculum-(\w+)$/)?.[1];
      const match = countries.find((c) => c.id === id);
      if (!match) return;
      setCountryId(match.id);
      document.getElementById("curriculum")?.scrollIntoView();
      // Leaves a plain hash behind, so the same link works again later.
      window.history.replaceState(null, "", "#curriculum");
    };
    const first = requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("hashchange", open);
    };
  }, []);

  const known = useT().all(countries);
  const country = known.find((c) => c.id === countryId) ?? known[0];
  // International has two programmes instead of twelve grades.
  const gradeIndex = index < country.grades.length ? index : 0;
  const grade = country.grades[gradeIndex];
  // Keep the chosen subject when the new grade teaches it.
  const subject = grade.subjects.find((s) => s.id === subjectId) ?? grade.subjects.find((s) => s.id === "math") ?? grade.subjects[0];

  return (
    <CurriculumContext
      value={{
        country,
        grade,
        gradeIndex,
        subject,
        chooseCountry: setCountryId,
        chooseGrade: setIndex,
        chooseSubject: setSubjectId,
      }}
    >
      {children}
    </CurriculumContext>
  );
}

export function useCurriculum() {
  const state = use(CurriculumContext);
  if (!state) throw new Error("useCurriculum must be used inside CurriculumProvider");
  return state;
}
