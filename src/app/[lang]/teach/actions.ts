"use server";

import { randomInt } from "node:crypto";
import { countries } from "@/data/curriculum";
import { isLang } from "@/i18n/config";
import { fullPhone } from "@/lib/booking";
import { keepApplicant } from "@/lib/server/applicants";
import { applicationErrors, experiences, fullLink, levelsTaught, readApplication, teachable, times, type ApplicationErrors } from "@/lib/teaching";

export type ApplyResult = { ok: true; code: string } | { ok: false; message: string; errors?: ApplicationErrors };
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export async function applyToTeach(input: unknown, lang?: string): Promise<ApplyResult> {
  const form = readApplication(input);
  if (!form) return { ok: false, message: "لم نتمكن من قراءة الطلب. حدّث الصفحة وحاول مرة أخرى." };
  const errors = applicationErrors(form);
  if (Object.keys(errors).length > 0) return { ok: false, message: "راجع البيانات المطلوبة ثم أرسل الطلب.", errors };

  const names = <T extends { id: string; name: string }>(list: readonly T[], ids: string[]) => list.filter((item) => ids.includes(item.id)).map((item) => item.name);
  const code = `T-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
  try {
    const kept = await keepApplicant({
      code,
      sentAt: new Date().toISOString(),
      name: form.name.trim(),
      whatsapp: fullPhone(form.phone, form.phoneCountry),
      countries: countries.filter((item) => form.countries.includes(item.id)).map((item) => (item.id === "intl" ? "منهج دولي" : item.label)),
      subjects: names(teachable, form.subjects),
      levels: names(levelsTaught, form.levels),
      experience: experiences.find((item) => item.id === form.experience)?.name ?? "",
      times: times.filter((item) => form.times.includes(item.id)).map((item) => `${item.name} (${item.hours})`),
      link: fullLink(form.link) || null,
      about: form.about.trim() || null,
      ...(isLang(lang) && lang !== "ar" && { lang }),
    });
    return kept ? { ok: true, code } : { ok: false, message: "التقديم من الموقع لم يبدأ بعد، ولم يصلنا طلبك." };
  } catch (error) {
    console.error("An application to teach was not stored", error);
    return { ok: false, message: "تعذّر إرسال الطلب الآن. بياناتك ما زالت هنا، حاول بعد قليل." };
  }
}
