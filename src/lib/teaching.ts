/** What an application to teach holds, and the rules it must meet. Used by the form and again by the server. */
import { countries, type CountryId, type SubjectArt } from "@/data/curriculum";
import { isCountry, phoneDigits, places } from "./booking";

/** The subjects under one name each: every country calls them something of its own. */
export const teachable: { id: SubjectArt; name: string }[] = [
  { id: "arabic", name: "اللغة العربية" },
  { id: "math", name: "الرياضيات" },
  { id: "science", name: "العلوم" },
  { id: "physics", name: "الفيزياء" },
  { id: "chemistry", name: "الكيمياء" },
  { id: "biology", name: "الأحياء" },
  { id: "english", name: "اللغة الإنجليزية" },
  { id: "social", name: "الدراسات الاجتماعية" },
  { id: "islamic", name: "التربية الإسلامية" },
  { id: "digital", name: "الحاسب والبرمجة" },
];
export const levelsTaught = [
  { id: "primary", name: "الابتدائي" },
  { id: "middle", name: "الإعدادي والمتوسط" },
  { id: "secondary", name: "الثانوي" },
  { id: "sat", name: "SAT" },
  { id: "igcse", name: "IGCSE" },
] as const;
export const experiences = [
  { id: "none", name: "لم أدرّس من قبل" },
  { id: "some", name: "أقل من 3 سنوات" },
  { id: "good", name: "من 3 إلى 7 سنوات" },
  { id: "long", name: "أكثر من 7 سنوات" },
] as const;
/** Each time of day with the light it brings to the page. */
export const times = [
  { id: "noon", name: "الظهر", hours: "من 1 إلى 4", phase: "day" },
  { id: "evening", name: "المغرب", hours: "من 5 إلى 7", phase: "sunset" },
  { id: "night", name: "الليل", hours: "من 8 إلى 10", phase: "night" },
] as const;
export const ABOUT_LIMIT = 800;

export type Application = {
  name: string;
  phoneCountry: CountryId;
  phone: string;
  /** Curricula they can teach. */
  countries: CountryId[];
  subjects: SubjectArt[];
  levels: string[];
  experience: string;
  times: string[];
  /** A lesson they recorded, anywhere on the web. */
  link: string;
  about: string;
};
export type ApplicationField = "subjects" | "countries" | "levels" | "times" | "link" | "about" | "name" | "phone";
export type ApplicationErrors = Partial<Record<ApplicationField, string>>;

const isLink = (text: string) => {
  try {
    const url = new URL(text);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
};
/** People paste addresses without the beginning. */
export const fullLink = (text: string) => (text.trim() && !/^[a-z]+:/i.test(text.trim()) ? `https://${text.trim()}` : text.trim());

export function applicationErrors(form: Application): ApplicationErrors {
  const errors: ApplicationErrors = {};
  if (form.subjects.length === 0) errors.subjects = "اختر مادة واحدة على الأقل.";
  if (form.countries.length === 0) errors.countries = "اختر منهجًا واحدًا على الأقل.";
  if (form.levels.length === 0) errors.levels = "اختر مرحلة واحدة على الأقل.";
  if (form.times.length === 0) errors.times = "اختر وقتًا واحدًا على الأقل.";
  if (form.link.trim() && !isLink(fullLink(form.link))) errors.link = "الرابط غير صحيح. انسخه كاملًا من شريط العنوان.";
  if (form.about.length > ABOUT_LIMIT) errors.about = "اختصر النص إلى 800 حرف.";
  if (form.name.trim().length < 2) errors.name = "اكتب اسمك.";
  if (!form.phone.trim()) errors.phone = "اكتب رقم واتساب لنتواصل معك.";
  else if (!places[form.phoneCountry].digits.test(phoneDigits(form.phone, form.phoneCountry))) errors.phone = places[form.phoneCountry].hint;
  return errors;
}

/** Turns whatever arrived over the network into an application, or null when it did not come from the form. */
export function readApplication(input: unknown): Application | null {
  if (typeof input !== "object" || input === null) return null;
  const raw = input as Record<string, unknown>;
  const text = (key: string, max: number) => (typeof raw[key] === "string" ? (raw[key] as string).slice(0, max) : "");
  const some = <T extends string>(key: string, known: readonly T[]) => known.filter((id) => Array.isArray(raw[key]) && (raw[key] as unknown[]).includes(id));
  if (!isCountry(raw.phoneCountry)) return null;
  return {
    phoneCountry: raw.phoneCountry,
    name: text("name", 61), phone: text("phone", 30), link: text("link", 300), about: text("about", ABOUT_LIMIT + 1),
    countries: some("countries", countries.map((item) => item.id)),
    subjects: some("subjects", teachable.map((item) => item.id)),
    levels: some("levels", levelsTaught.map((item) => item.id)),
    times: some("times", times.map((item) => item.id)),
    experience: experiences.find((item) => item.id === raw.experience)?.id ?? "none",
  };
}
