"use server";

import { randomInt } from "node:crypto";
import { isLang } from "@/i18n/config";
import { bookingErrors, fullPhone, hourLabel, needs, readRequest, type BookingErrors } from "@/lib/booking";
import { deliver } from "@/lib/server/bookings";
import { getCourse } from "@/lib/server/content";

export type BookingResult =
  /** `trial`: kept on this computer during development, not sent to anyone. */
  | { ok: true; code: string; trial: boolean }
  | { ok: false; message: string; errors?: BookingErrors };

// No 0/O or 1/I, so a parent can read the code out over the phone.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export async function sendBooking(input: unknown, lang?: string): Promise<BookingResult> {
  const request = readRequest(input);
  const course = request && (await getCourse(request));
  if (!request || !course) return { ok: false, message: "لم نتمكن من قراءة الطلب. حدّث الصفحة وحاول مرة أخرى." };

  const errors = bookingErrors(request, Date.now());
  if (Object.keys(errors).length > 0) return { ok: false, message: "راجع البيانات المطلوبة ثم أرسل الطلب.", errors };

  const code = `NF-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;
  const outcome = await deliver({
    code,
    sentAt: new Date().toISOString(),
    student: request.name.trim(),
    whatsapp: fullPhone(request.phone, request.phoneCountry),
    country: course.country.label,
    grade: course.grade.name,
    subject: course.subject.name,
    lesson: course.lessons.find((lesson) => lesson.id === request.lesson)?.title ?? null,
    need: needs.find((need) => need.id === request.need)?.label ?? "",
    note: request.note.trim() || null,
    day: request.day,
    time: hourLabel(request.hour),
    timeZone: request.zone,
    ...(isLang(lang) && lang !== "ar" && { lang }),
  });
  if (outcome === "closed") return { ok: false, message: "الحجز من الموقع لم يبدأ بعد، ولم يصلنا طلبك." };
  if (outcome === "failed") return { ok: false, message: "تعذّر إرسال الطلب الآن. بياناتك ما زالت هنا، حاول بعد قليل." };
  return { ok: true, code, trial: outcome === "trial" };
}
