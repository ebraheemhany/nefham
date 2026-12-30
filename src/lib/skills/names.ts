import type { T } from "@/i18n/t";
import { levels } from "@/data/skills/levels";
import { findStep } from "@/data/skills/phrases";

/** What a finished step of a skills course is called in the parents' report. */
export function skillName(address: string, t: T): string | null {
  const [, area, course, step] = address.split("/");
  if (area !== "skills") return null;
  if (course === "programming") {
    const level = levels[Number(step) - 1];
    return level ? `${t(level.title)} (${t("البرمجة")})` : null;
  }
  const found = course === "languages" ? findStep(step) : null;
  return found ? `${t(found.situation.name)} (${t(found.language.name)})` : null;
}
