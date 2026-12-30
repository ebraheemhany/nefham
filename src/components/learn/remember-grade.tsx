"use client";

import { useEffect } from "react";
import type { CountryId } from "@/data/curriculum";
import { suggestHome } from "@/lib/study";

/** The first subject a visitor opens tells their desk which grade they are in. */
export function RememberGrade({ country, grade }: { country: CountryId; grade: string }) {
  useEffect(() => suggestHome({ country, grade }), [country, grade]);
  return null;
}
