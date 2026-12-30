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

const long = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long", day: "numeric", month: "long" });
const weekday = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { weekday: "long" });
const month = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { month: "long" });
/** "الخميس 31 ديسمبر" */
export const dayLabel = (day: string) => long.format(parseDay(day)).replace("،", "");
export const weekdayLabel = (day: string) => weekday.format(parseDay(day));
export const monthLabel = (day: string) => month.format(parseDay(day));
