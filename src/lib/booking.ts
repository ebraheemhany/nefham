/** What a tutoring request holds, and the rules it must meet. Used by the form and again by the server. */
import { countries, type CountryId, type Level, type SubjectArt } from "@/data/curriculum";
import { outlines } from "@/data/outlines";

export const needs = [
  { id: "explain", label: "شرح الدرس من البداية" },
  { id: "homework", label: "حل مسائل وواجبات" },
  { id: "exam", label: "مراجعة قبل الامتحان" },
] as const;
export type NeedId = (typeof needs)[number]["id"];

/** Lessons start on the hour, from 1 in the afternoon to 9 in the evening. */
export const FIRST_HOUR = 13;
export const LAST_HOUR = 21;
/** How far ahead a lesson can be requested, starting tomorrow. */
export const DAYS_AHEAD = 14;
export const NOTE_LIMIT = 500;

export const hourLabel = (hour: number) => `${hour - 12}:00 ${hour < 15 ? "ظهرًا" : hour < 18 ? "عصرًا" : "مساءً"}`;

/** Each country's clock, and the shape of its mobile numbers after the country code. */
export const places: Record<CountryId, { zone: string | null; clock: string; code: string; digits: RegExp; hint: string }> = {
  eg: { zone: "Africa/Cairo", clock: "بتوقيت مصر", code: "+20", digits: /^1\d{9}$/, hint: "رقم المحمول في مصر 11 رقمًا ويبدأ بـ 01." },
  sa: { zone: "Asia/Riyadh", clock: "بتوقيت السعودية", code: "+966", digits: /^5\d{8}$/, hint: "رقم الجوال في السعودية 10 أرقام ويبدأ بـ 05." },
  ae: { zone: "Asia/Dubai", clock: "بتوقيت الإمارات", code: "+971", digits: /^5\d{8}$/, hint: "رقم الهاتف المتحرك في الإمارات 10 أرقام ويبدأ بـ 05." },
  qa: { zone: "Asia/Qatar", clock: "بتوقيت قطر", code: "+974", digits: /^\d{8}$/, hint: "رقم الجوال في قطر 8 أرقام." },
  kw: { zone: "Asia/Kuwait", clock: "بتوقيت الكويت", code: "+965", digits: /^\d{8}$/, hint: "رقم الهاتف في الكويت 8 أرقام." },
  intl: { zone: null, clock: "بتوقيتك المحلي", code: "+", digits: /^[1-9]\d{7,14}$/, hint: "اكتب الرقم كاملًا ومعه رمز الدولة." },
};
export const isCountry = (id: unknown): id is CountryId => typeof id === "string" && Object.hasOwn(places, id);

export type BookingRequest = {
  country: CountryId;
  /** Grade slug, as in /learn addresses. */
  grade: string;
  subject: SubjectArt;
  /** Lesson id such as "1-3". Empty when no single lesson was chosen. */
  lesson: string;
  need: NeedId;
  note: string;
  /** YYYY-MM-DD */
  day: string;
  hour: number;
  zone: string;
  name: string;
  /** Whose country code the number uses. */
  phoneCountry: CountryId;
  phone: string;
};
export type BookingField = "lesson" | "day" | "name" | "phone" | "note";
export type BookingErrors = Partial<Record<BookingField, string>>;

/** Units and lessons to choose from. Ids match the /learn addresses. */
export const lessonChoices = (subject: SubjectArt, level: Level) =>
  (outlines[subject][level] ?? []).map((unit, u) => ({
    title: unit.title,
    lessons: unit.lessons.map((lesson, l) => ({ id: `${u + 1}-${l + 1}`, title: typeof lesson === "string" ? lesson : lesson.title })),
  }));

/** Reads Arabic digits too, and drops spaces, dashes, the local leading zero and a repeated country code. */
export function phoneDigits(phone: string, country: CountryId) {
  const digits = phone
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");
  const code = places[country].code.slice(1);
  const international = digits.startsWith("00") || phone.trim().startsWith("+");
  const bare = digits.replace(/^00/, "");
  return (code && international && bare.startsWith(code) ? bare.slice(code.length) : bare).replace(/^0/, "");
}
export const fullPhone = (phone: string, country: CountryId) => places[country].code + phoneDigits(phone, country);

const DAY = 24 * 60 * 60 * 1000;

/** `now` keeps the check honest on both sides: a day of slack covers the distance between time zones. */
function dayIsOpen(day: string, now: number) {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T12:00:00Z`) : NaN;
  return time > now - DAY && time < now + (DAYS_AHEAD + 2) * DAY;
}

/** Problems a visitor can fix, worded for them. */
export function bookingErrors(request: BookingRequest, now: number): BookingErrors {
  const errors: BookingErrors = {};
  if (!request.day) errors.day = "اختر يوم الحصة.";
  else if (!dayIsOpen(request.day, now)) errors.day = "هذا اليوم لم يعد متاحًا. اختر يومًا آخر.";
  const name = request.name.trim();
  if (name.length < 2) errors.name = "اكتب اسم الطالب.";
  else if (name.length > 60) errors.name = "الاسم أطول من 60 حرفًا.";
  if (!request.phone.trim()) errors.phone = "اكتب رقم واتساب لنؤكد لك الموعد.";
  else if (!places[request.phoneCountry].digits.test(phoneDigits(request.phone, request.phoneCountry))) errors.phone = places[request.phoneCountry].hint;
  if (request.note.length > NOTE_LIMIT) errors.note = `اختصر الملاحظة إلى ${NOTE_LIMIT} حرف.`;
  return errors;
}

/** Turns whatever arrived over the network into a request, or null when it did not come from the form. */
export function readRequest(input: unknown): BookingRequest | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof raw[key] === "string" ? (raw[key] as string).slice(0, max) : "");
  const { country, phoneCountry, hour } = raw;
  if (!isCountry(country) || !isCountry(phoneCountry)) return null;
  const grade = countries.find((c) => c.id === country)?.grades.find((g) => g.slug === raw.grade);
  const subject = grade?.subjects.find((s) => s.id === raw.subject);
  const need = needs.find((n) => n.id === raw.need);
  if (!grade || !subject || !need) return null;
  if (typeof hour !== "number" || !Number.isInteger(hour) || hour < FIRST_HOUR || hour > LAST_HOUR) return null;
  const lesson = text("lesson", 10);
  if (lesson && !lessonChoices(subject.id, grade.level).some((unit) => unit.lessons.some((l) => l.id === lesson))) return null;
  return {
    country, grade: grade.slug, subject: subject.id, lesson, need: need.id, hour, phoneCountry,
    note: text("note", NOTE_LIMIT + 1), day: text("day", 10), name: text("name", 61), phone: text("phone", 30),
    zone: places[country].zone ?? text("zone", 60),
  };
}
