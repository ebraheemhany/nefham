import { localeOf, type Lang } from "@/i18n/config";

/** Days as YYYY-MM-DD in the visitor's own time zone. */
export const isoDay = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export function parseDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: string, count: number) {
  const date = parseDay(day);
  date.setDate(date.getDate() + count);
  return isoDay(date);
}

const formats = new Map<string, Intl.DateTimeFormat>();
/** Making a format is slow, so each is made once. */
export function formatDate(date: Date, lang: Lang, options: Intl.DateTimeFormatOptions) {
  const key = lang + JSON.stringify(options);
  let format = formats.get(key);
  if (!format) formats.set(key, (format = new Intl.DateTimeFormat(localeOf[lang], options)));
  return format.format(date);
}
/** "الخميس 31 ديسمبر", "Thursday 31 December" */
export const dayLabel = (day: string, lang: Lang = "ar") => formatDate(parseDay(day), lang, { weekday: "long", day: "numeric", month: "long" }).replace("،", "");
export const weekdayLabel = (day: string, lang: Lang = "ar") => formatDate(parseDay(day), lang, { weekday: "long" });
/** For narrow places. Arabic names of days and months are short already. */
const width = (lang: Lang) => (lang === "ar" ? "long" : "short");
export const weekdayShort = (day: string, lang: Lang = "ar") => formatDate(parseDay(day), lang, { weekday: width(lang) });
export const monthLabel = (day: string, lang: Lang = "ar") => formatDate(parseDay(day), lang, { month: width(lang) });
/** "31 ديسمبر" */
export const shortDay = (day: string, lang: Lang = "ar") => formatDate(parseDay(day), lang, { day: "numeric", month: "long" });
