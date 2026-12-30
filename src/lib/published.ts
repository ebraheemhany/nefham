"use client";

import { useEffect, useState } from "react";
import type { Published } from "./course-doc";

type Courses = Record<string, Published>;
const loading = new Map<string, Promise<Courses>>();

/** What the team has published in a grade, or in a whole country with "all". Asked for once per visit. */
export function loadPublished(country: string, grade: string): Promise<Courses> {
  const key = `${country}/${grade}`;
  let answer = loading.get(key);
  if (!answer) {
    answer = fetch(`/api/outline/${key}`).then((response) => (response.ok ? (response.json() as Promise<Courses>) : Promise.reject(new Error(String(response.status)))));
    loading.set(key, answer);
    // Ask again next time rather than remembering a failure.
    answer.catch(() => loading.delete(key));
  }
  return answer;
}

/** Null until the answer arrives. Offline, the sample outlines stand in. */
export function usePublished(country: string, grade: string): Courses | null {
  const key = `${country}/${grade}`;
  const [found, setFound] = useState<{ key: string; courses: Courses } | null>(null);
  useEffect(() => {
    let here = true;
    loadPublished(country, grade).then(
      (courses) => here && setFound({ key, courses }),
      () => here && setFound({ key, courses: {} }),
    );
    return () => {
      here = false;
    };
  }, [country, grade, key]);
  return found?.key === key ? found.courses : null;
}
