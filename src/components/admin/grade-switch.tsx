"use client";

import { useRouter } from "next/navigation";
import { CountryPick, GradePick } from "@/components/site/school-picks";
import { countries, type CountryId } from "@/data/curriculum";

/** Moves between grades by address, so that a colleague can be sent the same page. */
export function GradeSwitch({ country, grade }: { country: CountryId; grade: string }) {
  const router = useRouter();
  const from = countries.find((item) => item.id === country) ?? countries[0];
  const go = (id: string, slug: string) => router.push(`/admin/courses?country=${id}&grade=${slug}`);
  return (
    <div className="admin-row grade-switch">
      <CountryPick
        value={country}
        onChange={(id) => {
          const next = countries.find((item) => item.id === id) ?? from;
          go(next.id, (next.grades.find((item) => item.slug === grade) ?? next.grades[0]).slug);
        }}
      />
      <GradePick country={from} value={grade} onChange={(slug) => go(country, slug)} />
    </div>
  );
}
